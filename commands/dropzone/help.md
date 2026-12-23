# gc tutor dropzone

Permanent local browser-to-`tmux` file upload & extraction bridge (`127.0.0.1:4011/setup.html`).
Lets Windows/WSL2, macOS, and Linux operators drag-and-drop `.ppt`, `.pptx`, `.pdf`, `.docx`, `.xlsx`, screenshots (`Ctrl+V`), audio, video, `.zip` archives, and source files straight into an active Gas City `tmux` chat session (`gc session nudge`), with automatic slide/document Markdown extraction.

## Usage
  gc tutor dropzone [--status]
  gc tutor dropzone --serve [--port 4011]
  gc tutor dropzone --install-service [--port 4011]
  gc tutor dropzone --list
  gc tutor dropzone --extract <file>

## Optional settings (environment variables, all unset by default)
  GC_GALLERY_FALLBACK_DIR     folder of static pages to serve at `/`
  GC_DROPZONE_AUDIO_DIR       extra upload destination for audio (absolute path);
                              `/upload-audio` saves here, else `<city>/uploads/audio`
  GC_DROPZONE_SCREENING_ROOM  name of a page at `<city>/private-renders/<name>/<name>.html`,
                              served at `/screening-room` and `/<name>.html`

`--install-service` writes the ones that are set into the service file. Set them
again when you reinstall it.
