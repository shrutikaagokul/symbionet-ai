# Material intelligence

The offline pipeline combines synonym/rule detection, explicit property extraction and TF-IDF unigram/bigram similarity against eight material knowledge entries. It does not call a paid LLM. A locally installed Sentence Transformers model can be enabled through `SENTENCE_MODEL_PATH`; the optional package/model is not bundled or downloaded automatically. That path has not been exercised here.

Recognized categories: rice husk, bagasse, coconut shells, concrete/demolition debris, recycled aggregate, steel slag, fly ash and processed biomass. Synonyms prioritize explicit names over similarity. A low similarity score gives `unknown`, not a guessed composition.

Extractors identify explicitly stated moisture, silica, purity and quantities in tonnes or kg. Every result includes value, unit, source, matching text, page marker where available, extraction method and unconfirmed review status. All occurrences are shown, allowing conflicting values to be inspected. Registration permits correction and links confirmed extraction provenance. Unknown values remain null or absent.

Uploads accept PDF magic bytes and `.pdf`, at most 5 MB and 50 pages. Extracted text is limited to 50,000 characters. Scanned/encrypted/unreadable reports produce a manual-entry error; OCR is not implemented. Uploaded text is data, never code or system instructions. Documents belong to their uploading account.

CSV material imports accept explicit columns matching ResourceIn; nested details may be provided as JSON in a CSV cell. Up to 500 rows / 1 MB are validated before any insert. A failed row prevents the whole import. Sample: `data/seed/material-import.csv`.

Limitations: extraction is intentionally narrow and does not understand arbitrary scientific notation, complex tables or every compound. Similarity is not a probability of suitability, safety or regulatory approval. Unsupported industrial material characterization requires expert entry.
