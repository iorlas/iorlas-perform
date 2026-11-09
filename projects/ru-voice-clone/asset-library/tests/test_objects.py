import copy
import importlib.util
import math
from pathlib import Path
import tempfile
import unittest
import yaml

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('objects',ROOT/'asset-library/tools/objects.py')
objects=importlib.util.module_from_spec(spec)
spec.loader.exec_module(objects)

class ObjectPlacement(unittest.TestCase):
    def setUp(self):
        source=yaml.load((ROOT/'worlds/do-vesny/godot-poc/objects.yaml').read_text(),Loader=objects.SceneLoader)
        self.doc={'schema':'scene-objects/1','scene':'test','objects':[copy.deepcopy(o) for o in source['objects'] if o['id'] in ['writing_table','table_phone']]}
        self.doc['objects'][0]['baseline']='paper.table.v1'
        self.doc['objects'][0].pop('variant',None)

    def resolve(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'scene.yaml'
            path.write_text(yaml.safe_dump(self.doc))
            return objects.resolve(path,write=False)

    def test_on_is_relationship_not_boolean(self):
        self.assertEqual(yaml.load('relation: on',Loader=objects.SceneLoader)['relation'],'on')
        result=self.resolve()
        table,phone=result['objects']
        self.assertEqual(phone['world_position_m'][1],table['dimensions_m'][1])
        self.assertGreater(phone['local_position_m'][0],0)
        self.assertLess(phone['local_position_m'][2],0)

    def test_parent_rotation_rotates_local_offset(self):
        self.doc['objects'][0]['placement']['yaw_deg']=90
        table,phone=self.resolve()['objects']
        x,y,z=phone['local_position_m']
        self.assertAlmostEqual(phone['world_position_m'][0],table['world_position_m'][0]+z)
        self.assertAlmostEqual(phone['world_position_m'][2],table['world_position_m'][2]-x)

    def test_oversized_object_is_rejected(self):
        self.doc['objects'][1]['baseline']='paper.cupboard.v1'
        self.doc['objects'][1].pop('must_have')
        self.doc['objects'][1].pop('variant')
        with self.assertRaisesRegex(ValueError,'footprint exceeds'):
            self.resolve()

    def test_missing_parent_and_cycles_are_rejected(self):
        self.doc['objects'][0]['placement']['parent']='table_phone'
        with self.assertRaisesRegex(ValueError,'dependency cycle'):
            self.resolve()

    def test_missing_visual_feature_is_not_silently_substituted(self):
        self.doc['objects'][1]['must_have'].append('dragon-carving')
        with self.assertRaisesRegex(ValueError,'cannot satisfy'):
            self.resolve()

    def test_no_unsupported_mutation(self):
        self.doc['objects'][1]['variant']['stretch']=[1,4,1]
        with self.assertRaisesRegex(ValueError,'unsupported mutation'):
            self.resolve()

    def test_invalid_color_slot_rejected(self):
        self.doc['objects'][1]['variant']['colors']={'made_up':'ffffff'}
        with self.assertRaisesRegex(ValueError,'unknown material'):
            self.resolve()

    def test_deterministic_variant_and_baseline_preservation(self):
        before=(ROOT/'asset-library/catalog/baselines.json').read_bytes()
        first=self.resolve()
        second=self.resolve()
        self.assertEqual(first,second)
        self.assertEqual(before,(ROOT/'asset-library/catalog/baselines.json').read_bytes())

    def test_parent_scale_updates_support_height(self):
        self.doc['objects'][0]['variant']={'scale':.8}
        table,phone=self.resolve()['objects']
        self.assertAlmostEqual(phone['world_position_m'][1],.805*.8)

    def test_unknown_baseline_does_not_pick_top_search_result(self):
        self.doc['objects'][1].pop('baseline')
        with self.assertRaisesRegex(ValueError,'select a baseline explicitly'):
            self.resolve()

if __name__=='__main__':
    unittest.main()
