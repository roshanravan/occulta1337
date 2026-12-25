"""Read-only CP08 source validation. Prints aggregate counts only."""
import io
import json
from pathlib import Path, PurePosixPath
import subprocess
import sys
import warnings
from zipfile import ZipFile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
FORMATS = {'.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG', '.webp': 'WEBP'}
VALIDATE = """
import {validatePrivateLoadouts} from './assets/private-loadouts.mjs'
import {readFileSync} from 'node:fs'
const archive = validatePrivateLoadouts(JSON.parse(readFileSync(0,'utf8')))
process.stdout.write(JSON.stringify(archive))
"""


class SourceError(Exception):
    pass


def review(extraction, archive):
    if extraction.stat().st_size > 1024 * 1024:
        raise SourceError('extraction exceeds importer limit')
    result = subprocess.run(['node', '--input-type=module', '-e', VALIDATE],
                            input=extraction.read_text(encoding='utf-8-sig').encode(),
                            capture_output=True, cwd=ROOT, timeout=20)
    if result.returncode:
        raise SourceError('extraction rejected by private importer')
    data = json.loads(result.stdout)
    classes = data['class_loadouts']
    screens = data['customization_screens']
    if (len(classes), len(screens)) != (8, 33):
        raise SourceError('expected 8 slots and 33 customization screens')
    names = {r['source']['filename'] for r in classes + screens}
    if len({n.casefold() for n in names}) != 41:
        raise SourceError('ambiguous source names')
    metadata = 0
    with ZipFile(archive) as z, warnings.catch_warnings():
        warnings.simplefilter('error')
        files = [f for f in z.infolist() if not f.is_dir()]
        if len(files) != 41 or {PurePosixPath(f.filename).name for f in files} != names:
            raise SourceError('archive must match all 41 filenames exactly once')
        for entry in files:
            if not 0 < entry.file_size <= 15 * 1024**2:
                raise SourceError('image outside private importer size limit')
            # Read directly from ZIP. Never extract archive paths to disk.
            with Image.open(io.BytesIO(z.read(entry))) as image:
                if image.format != FORMATS[PurePosixPath(entry.filename).suffix.lower()] or getattr(image, 'n_frames', 1) != 1:
                    raise SourceError('image format mismatch or unexpected animation')
                metadata += int(bool(image.getexif() or image.info.get('xmp')))
                image.load()
    return dict(matched=41, slots=8, screens=33, exif_or_xmp=metadata,
                tentative=sum(r['identity_confidence']=='tentative' for r in screens),
                visible_labels=sum(len(r['visible_attachment_labels']) for r in screens),
                displayed_values=sum(v is not None for r in screens for v in r['game_stats'].values()))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit('Usage: python tools/check_loadout_sources.py EXTRACTION_JSON PHOTO_ZIP')
    try:
        print(json.dumps(review(*map(Path, sys.argv[1:]))))
    except Exception as error:
        # Do not log private filenames, metadata, source values or decoder messages.
        sys.exit('Source check failed: '+(str(error) if type(error) is SourceError else type(error).__name__))
