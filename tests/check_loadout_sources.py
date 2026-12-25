"""Synthetic-only acceptance test for the CP08 source checker."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import json
import subprocess
import sys
import unittest
import base64

ROOT = Path(__file__).resolve().parents[1]
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')


class SourceTests(unittest.TestCase):
    def test_matching_and_privacy(self):
        with TemporaryDirectory(dir=ROOT/'test-results') as temp:
            source = Path(temp)/'fixture.json'
            photos = Path(temp)/'fixture.zip'
            def record(i):
                ref = dict(photo_number=i, filename=f'privateTest{i}.png')
                if i <= 8:
                    weapon = dict(name='Fixture', variant='A')
                    return dict(source=ref, class_name=['Assault','Engineer','Support','Recon'][(i-1)//2],
                                slot=1+(i-1)%2, faction='X', training_path='X', primary=weapon,
                                secondary=weapon, gadget_1='X', gadget_2='X', throwable='X', melee='X')
                stats = dict.fromkeys('DMG ROF MAG HIPFIRE PRECISION CONTROL MOBILITY'.split())
                stats['MAG'] = 0
                return dict(source=ref, weapon='Fixture', variant='A', identity_confidence='tentative',
                            displayed_badge_level=None, game_stats=stats, equipped_label=None,
                            visible_attachment_labels=[], attachment_list_complete=False, notes=None,
                            unlabeled_icon_values_left_to_right=None)
            rows = [record(i) for i in range(1,42)]
            data = dict(project='OCCULTA1337', schema_version=1, capture_date='2026-01-01',
                        source_photo_count=41, class_loadouts=rows[:8], customization_screens=rows[8:])
            source.write_text(json.dumps(data), encoding='utf8')
            def run():
                result = subprocess.run([sys.executable, ROOT/'tools/check_loadout_sources.py',source,photos],
                                        capture_output=True, text=True)
                self.assertNotIn('privateTest',result.stdout+result.stderr)
                return result
            for case in ['valid','missing','duplicate','corrupt']:
                with ZipFile(photos,'w') as z:
                    for row in rows:
                        name = row['source']['filename']
                        if row is rows[-1] and case=='missing':
                            continue
                        if row is rows[-1] and case=='duplicate':
                            name='nested/privateTest1.png'
                        z.writestr(name,b'bad' if case=='corrupt' else PNG)
                result=run()
                if case=='valid':
                    self.assertEqual(result.returncode,0,result.stderr)
                    self.assertEqual(json.loads(result.stdout)['displayed_values'],33)
                else:
                    self.assertNotEqual(result.returncode,0)


if __name__ == '__main__':
    (ROOT/'test-results').mkdir(exist_ok=True)
    unittest.main()
