Open index.html in a browser. No server or installation is required.

Fixtures and Tools show snapshots of settings/fixtures.dat and tools3.dat.
Open settings files accepts multiple files, including a profile XML and both
DAT files. Opening files replaces only the corresponding data in the browser;
it does not change the HTML's embedded snapshot or write to the originals.

After replacing files in settings/, refresh the embedded snapshots with:
  node profile-reader/refresh-snapshots.cjs
Then refresh the browser page.

Search, hide-zero filtering and CSV export work in every view. Binary data is
displayed in stored units; the viewer does not rescale tool or fixture values.

Supported binary layouts (validated against the supplied files):
  fixtures.dat: 254 six-double little-endian records, then 254 newline-terminated
                descriptions. Record 0 is fixture 1 (G54), record 5 is G59.
  tools3.dat: 255 length-prefixed name records with 66-byte numeric payloads,
              followed by 255 bytes of 0x01. Record 0 is T0.
Unexpected/truncated formats produce an error rather than partial tables.
Unused tool-record fields are not displayed or modified.

Validation:
  node profile-reader/check-data.cjs
