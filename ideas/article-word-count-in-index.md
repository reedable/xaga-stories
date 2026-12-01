# Article word count as indexed data

Consider indexing the number of words in the saved article body. Xaga could
update the derived count when it updates the article’s content, making word
count available for future list filters or search criteria.

Completeness is the main caveat. Xaga does not download full text for every
Feed item. Some entries have only a summary, and a capture can be partial.
A summary count says nothing about the full article’s length. Any future
filter would need to distinguish unknown or partial lengths from measured
lengths and explain which articles the result covers.

A word count can support a reading-time estimate without tying the stored
value to an assumed reading speed. Decide whether filtering by article
length is useful with the actual coverage of a library before storing it.
