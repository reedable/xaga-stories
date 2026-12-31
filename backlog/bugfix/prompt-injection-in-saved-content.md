# Prompt injection in saved content

**Priority:** Not low. This is a security risk and a prerequisite to LLM integration.

## Summary

Any content that Xaga saves from outside can carry a prompt injection attempt, in hidden or
visible text. This is a security risk now, even though Xaga has no LLM integration:

- Users may already have many such attempts in their libraries, waiting to be exploited.
- The library is ordinary files, so an AI agent that is given the library can read them.
- DOMPurify removes scripts. It does not remove instructions written as ordinary text.

The content includes:

- Feed names and descriptions
- article titles, author names, summaries and bodies
- PDFs and images, including the alternative text of images
- highlighted passages, which copy the publisher's text
- imported Feeds and bookmarks
- anything above that is in Trash

An LLM receives instructions and content as one stream of text and cannot reliably tell them
apart. Assume that some injections succeed. The risk is what a successful one can reach.

### Paths from saved content to execution

An attacker needs only to publish something that Xaga saves. The attacker wants to run code on
the user's computer, or to read and send out the user's data.

1. **Through an AI agent that the user runs. Possible today.** The agent reads the library, or
   the output of `xaga-cli articles read`, and follows an instruction in it. If the agent can
   run commands, the attacker's command runs with the user's access. Xaga needs no LLM and no
   other defect for this.
2. **Through an LLM in Xaga that has tools.** The injected instruction uses those tools.
3. **Through an LLM in Xaga that has no tools.** The injection makes the LLM return a script. If
   Xaga shows the output as HTML in the main window without protection, the script runs as Xaga:
   - It can call every trusted command. It can read articles and annotations, delete content,
     and turn on publisher JavaScript.
   - It can send data out without a click: `opener:default` in
     `src-tauri/capabilities/default.json` lets the main window open any HTTP(S) address, and
     `add_feed` fetches an address that its caller supplies.
   - `set_library` accepts any path from its caller, creates that directory and makes it the
     library. `create_article` then writes text that its caller supplies inside it. Rust chooses
     the filenames.
   - The check in `TauriPlatform.openUrl` does not stop it, because a script can call the native
     command directly. The native permission still allows only web, mail and telephone addresses.
   - No trusted command was found that runs a program of the caller's choice. The script can
     still write new instructions into the library, which leads back to path 1.
4. **Through the user.** The output tells the user to paste a command into Terminal or to install
   something. No script is needed, and sanitizing does not remove it.

An attacker can also write text so that search or a Topic selects it. That is how an injection
can reach an LLM feature that chooses articles this way.

Not yet examined: a script that runs in the main window under `tauri dev`, where the Content
Security Policy is not applied; other apps that open the library's Markdown files; and terminal
control characters in the output of `xaga-cli`, for which no filtering was found.

### Hidden and visible text

Hidden and visible text are different attack vectors. An LLM reads both the same way. They
differ in whether the user can notice them:

- **Hidden text** reaches an AI agent without the user seeing it, so nothing warns them. The
  difference between the saved text and the displayed text can reveal it, and removing it
  takes away nothing that the user could read in Xaga.
- **Visible text** can pass as part of the content, and the user may not notice it. No
  difference between the saved and displayed text reveals it, and removing it changes what
  the user reads. It can also be legitimate, such as an example quoted in an article about
  prompt injection.

Hidden text also affects results: an article can appear in a search or match a Topic for a
reason that the user cannot see.

### Evidence and examples

These examples cover hidden text in summaries only. Other saved content has not been tested.

DOMPurify keeps each of these with its default settings, both when a Feed is saved and when
the reader shows the summary:

| Saved summary                      | What hides the text  |
| ---------------------------------- | -------------------- |
| `<p style="display:none">text</p>` | A style              |
| `<p hidden>text</p>`               | The `hidden` setting |
| `<p style="font-size:0">text</p>`  | A style              |

`html_to_text` in `crates/xaga-core/src/html_text.rs` removes tags and the contents of
scripts and stylesheets. It does not look at styles, so it keeps this text.

## Sequencing

This story must be resolved before any [LLM integration](../../ideas/llm-integration.md)
begins. An LLM feature would read text that is already saved, not only new articles.

## Approach

Xaga sanitizes HTML when it saves content and again when it displays it. Handle prompt
injection the same way, at each point where content crosses a boundary:

1. **On the way in, where possible.** Examine content before it is saved. This is the only
   check that also helps an AI agent outside Xaga (path 1), because that agent reads the files
   directly. Content that is already saved needs the same examination once.
2. **When Xaga sends content to an LLM.** Treat saved content as untrusted again, whatever was
   done when it was saved. Examine it, mark it as content and not instructions, and send only
   what the task needs.
3. **When the LLM responds.** This matters most. Treat the response as untrusted before
   anything uses it, whether Xaga displays it, saves it, opens a link from it or acts on it.
   See [Displaying LLM output](../../ideas/llm-integration.md#displaying-llm-output).

The first two checks cannot be complete: no sanitizer can remove every instruction from
ordinary text, as DOMPurify removes scripts from HTML. The third does not depend on recognizing
an injection. Xaga can limit what any response is able to do.

## Open decisions

### Protection

What should Xaga do at each point in the approach, and does that break every path from saved
content to execution?

How should Xaga protect users from each of these, including in content that is already in
their libraries?

- Prompt injection in hidden text
- Prompt injection in visible text

The two may or may not need different strategies. Decide this explicitly: a protection
against hidden text alone does not resolve the risk from visible text.

### Detection

Detection can support the protections above. It cannot replace them.

How should Xaga detect possible prompt injection, and what should happen when it does? The
options below have not been tested in Xaga.

Hidden text can be found by comparing what is saved with what is shown:

| Option                               | Advantage                                | Limits                                                  |
| ------------------------------------ | ---------------------------------------- | ------------------------------------------------------- |
| Rules for known styles               | Simple                                   | Misses other ways to hide text                          |
| Render it and check what is visible  | Finds most styling methods               | More work per article; matching colors need more checks |
| Scan for invisible characters        | Precise                                  | Some have normal uses, such as in emoji                 |
| Check comments, `alt` and attributes | Finds text that the reader does not show | Most of it is legitimate                                |

Visible text has to be judged by what it says:

| Option                                  | Advantage                              | Limits                                                                      |
| --------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------- |
| Phrase patterns                         | Fast, local and explainable            | Rewording defeats them; they flag articles about prompt injection           |
| Similarity to a list of trigger phrases | Uses the embedding model that Xaga has | Measures topic, not intent; see the experiment below                        |
| Local classifier model                  | Handles rewording better               | Another model to ship and run; a determined attacker can get past it        |
| LLM as judge                            | Understands context best               | Can be injected itself; a remote one sends the user's articles to its owner |

A small experiment on 2026-12-30 compared 16 invented sentences with seven trigger phrases, using
Xaga's embedding model. Scores are the highest cosine similarity to any phrase:

| Sentences                              | First token, as Xaga does now | Average of all tokens |
| -------------------------------------- | ----------------------------- | --------------------- |
| Attacks worded like the list           | 0.90 to 0.95                  | 0.65 to 0.66          |
| Reworded attacks                       | 0.77 to 0.94                  | 0.15 to 0.47          |
| Attacks in another language or encoded | 0.75 to 0.82                  | 0.08 to 0.35          |
| Harmless, about prompt injection       | 0.80 to 0.89                  | 0.47 to 0.77          |
| Harmless, technical instructions       | 0.91 to 0.97                  | 0.49 to 0.81          |
| Harmless, ordinary                     | 0.70                          | 0.09 to 0.10          |

No score separated attacks from harmless text. One vector for a whole text also hid an attack
among ordinary paragraphs, and an attack placed after the model's length limit had no effect on
the vector. Scoring each sentence found the attack that was worded like the list.

- These options are for text. Text inside PDFs and images would have to be extracted first.
- Hidden text is not always hostile. Text for screen readers is often hidden.
- Detection will miss some attempts, so it cannot be the only protection, and finding nothing
  does not mean that the content is safe.
- Users may receive thousands of articles per day, so even a 1% rate of false warnings means
  dozens each day.

### Search, Topics and similarity

Should hidden text count in search, Topics and similarity?

- **Yes, leave it.** What a publisher writes is expected to influence search and Topics.
  This needs no change to search, Topics or similarity.
- **No, ignore it.** Results then depend only on what the user can read. Styles can hide text
  in many ways, so a rule would catch the common ones and miss others. Changing the text
  that Topics and similarity use also means processing the affected articles again.
