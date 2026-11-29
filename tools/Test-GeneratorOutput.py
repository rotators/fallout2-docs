"""Check output ownership, conflicting URLs, and anchor validation in a temporary site."""
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
DLL = ROOT / 'tools/FoDocs.Generator/bin/Debug/net10.0/FoDocs.Generator.dll'


def check(command, *expected_errors):
    result = subprocess.run(command, capture_output=True, text=True)
    messages = result.stdout + result.stderr
    assert (result.returncode != 0) == bool(expected_errors), messages
    for message in expected_errors:
        assert message in messages, messages


with tempfile.TemporaryDirectory(prefix='fodocs-output-') as temporary:
    root = Path(temporary) / 'repo'
    pages = root / 'content/pages'
    pages.mkdir(parents=True)
    guide = pages / 'guide.md'
    source = '---\ntitle: Guide\noutput: guide.html\n---\n\n# Guide\n'
    guide.write_text(source, encoding='utf-8')
    (root / 'style.css').touch()
    build = ['dotnet', str(DLL), '--root', str(root)]

    for protected in ('content', 'content/pages', 'img/preview', 'symbols', 'highslide', 'tools', '.git'):
        check([*build, '--output', str(root / protected), '--clean'], 'overlaps source directory')
    check([*build, '--output', str(root / 'img/preview')], 'overlaps source directory')
    check([*build, '--content', str(root / 'draft/input'), '--output', str(root / 'draft'), '--clean'],
          'overlaps source directory')
    check([*build, '--output', str(root), '--clean'], 'separate directory')
    check([*build, '--output', temporary, '--clean'], 'separate directory')
    assert guide.read_text(encoding='utf-8') == source

    shared = root / 'existing'
    shared.mkdir()
    keep = shared / 'keep.txt'
    keep.write_text('keep')
    check([*build, '--output', str(shared), '--clean'], 'nonempty custom output')
    check([*build, '--output', str(shared)])
    check([*build, '--output', str(shared), '--clean'], 'nonempty custom output')
    assert keep.read_text() == 'keep'

    preview = root / 'preview'
    check([*build, '--output', str(preview)])
    obsolete = preview / 'obsolete.html'
    obsolete.touch()
    check([*build, '--output', str(preview), '--clean'])
    assert (preview / 'guide.html').is_file() and not obsolete.exists()

    check([*build, '--clean'])
    output = root / '_site'
    before = (output / 'guide.html').read_bytes()
    (output / 'keep.txt').touch()
    duplicate = pages / 'second.md'
    duplicate.write_text(source.replace('guide.html', 'sub/../guide.html'), encoding='utf-8')
    check([*build, '--clean'], 'Conflicting output', 'guide.html', 'guide.md', 'second.md')
    assert (output / 'keep.txt').is_file() and (output / 'guide.html').read_bytes() == before

    # The extra page has no inbound links. Every page still needs unique IDs.
    check_page = output / 'anchors.html'
    markup = """<a id="guide" name="guide"></a><p id='Guide'></p><a href="#guide">guide</a>
<!-- <span id="guide"></span> --><script>let text = '<p id="guide">';</script>"""
    check_page.write_text(markup, encoding='utf-8')
    duplicate.unlink()
    powershell = shutil.which('pwsh') or shutil.which('powershell')
    validate = [powershell, '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File',
                str(ROOT / 'tools/Validate-Site.ps1'), '-Root', str(root)]
    check(validate)
    check_page.write_text(markup + '<b id=guide></b>', encoding='utf-8')
    check(validate, 'Duplicate id', 'anchors.html', 'guide')

print('Generator output checks passed for protected paths, custom cleans, duplicate URLs, and duplicate IDs.')
