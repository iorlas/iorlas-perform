"""Contracts that prevent authoring mistakes from silently changing the film."""
import copy
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import compile_scene as compiler


class AuthoringContract(unittest.TestCase):
    def setUp(self):
        self.docs, _ = compiler.load_inputs()

    def reject(self, mutate, message):
        mutate(self.docs)
        with self.assertRaisesRegex(ValueError, message):
            compiler.compile_data(self.docs)

    def test_deterministic_non_mutating_compilation_and_single_action_source(self):
        before = copy.deepcopy(self.docs)
        first = compiler.compile_data(self.docs)
        self.assertEqual(first, compiler.compile_data(self.docs))
        self.assertEqual(before, self.docs)
        event = first['room.film.json']['scenes'][0]['events'][0]
        self.assertEqual(event['action'], self.docs['story']['scenes'][0]['beats'][0]['prose'])
        self.assertIn('micro_strength', first['look.json']['surfaces']['presets']['cloth'])

    def test_rejects_material_typo(self):
        self.reject(lambda d: d['materials']['presets']['cloth'].update(sheen_amount=.8), 'expected fields')

    def test_requires_binding_for_each_object(self):
        self.reject(lambda d: d['look']['surfaces']['bindings'].pop('doorway'), 'every scene object')

    def test_rejects_unknown_preset(self):
        self.reject(lambda d: d['look']['surfaces']['bindings'].update(sofa='magic'), 'unknown/non-surface')

    def test_rejects_out_of_range_shader_strength(self):
        self.reject(lambda d: d['materials']['presets']['cloth'].update(sheen=10), 'finite number')

    def test_rejects_script_as_parameter(self):
        self.reject(lambda d: d['performance']['door'].update(angle_deg='eval(78)'), 'finite number')

    def test_rejects_unsupported_motion(self):
        self.reject(lambda d: d['performance']['actor']['path'].update(to=[0,1]), 'travel along X only')

    def test_rejects_rate_mismatch(self):
        self.reject(lambda d: d['camera'].update(fps=24), 'frame rates')

    def test_rejects_camera_gap(self):
        self.reject(lambda d: d['camera']['shots'][1].update(f0=46), 'contiguous')

    def test_portal_destination_cannot_be_the_exterior_space(self):
        self.reject(lambda d: d['performance']['portal'].update(destination_space='outside'), 'separate from exterior')

    def test_door_must_appear_before_contact(self):
        self.reject(lambda d: d['performance']['portal']['appear'].update(f1=180), 'before reach')

    def test_render_quality_rejects_unsupported_aa_mode(self):
        self.reject(lambda d: d['look']['quality'].update(msaa_samples=99), '4x MSAA')

    def test_rejects_footsteps_outside_walking_interval(self):
        self.reject(lambda d: d['performance']['audio'].update(footsteps_frames=[200]), 'footstep frame')

    def test_rejects_duplicate_action_wording(self):
        self.reject(lambda d: d['film']['scenes'][0]['events'][0].update(action='old cupboard description'), 'action text is generated')

    def test_rejects_duplicate_keys_and_executable_yaml(self):
        with tempfile.TemporaryDirectory() as temp:
            file = Path(temp)/'test.yaml'
            file.write_text('name: first\nname: second\n')
            with self.assertRaisesRegex(ValueError, 'duplicate YAML key'):
                compiler.read(file)
            file.write_text('!!python/object/apply:os.system [echo unsafe]\n')
            with self.assertRaises(Exception):
                compiler.read(file)

    def test_stale_check_rejects_manual_edits_without_writing(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            source = root/'input.yaml'
            source.write_text('schema: test\n')
            with patch.object(compiler, 'load_inputs', return_value=(self.docs, {'source':source})):
                compiler.compile_scene(root)
                compiler.compile_scene(root, check=True)
                target = root/'look.json'
                target.write_text('{}\n')
                with self.assertRaisesRegex(ValueError, 'stale generated files'):
                    compiler.compile_scene(root, check=True)
                self.assertEqual(target.read_text(), '{}\n')


if __name__ == '__main__':
    unittest.main()
