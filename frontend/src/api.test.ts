import {describe,it,expect} from 'vitest';
import {resourcePayload} from './api';
describe('registration payload',()=>{
 const fields={name:'Rice husk',facility_id:'1',category:'rice_husk',quantity:'100',unit:'kg',start_date:'2026-12-01',end_date:'2026-12-31',moisture:'',silica:'65',purity:'',price:'',disposal_cost:'0',frequency:'one-time',contamination:'unknown'};
 it('preserves unknowns and delegates explicit unit conversion to the API',()=>{
  const p=resourcePayload('materials',fields);
  expect(p.details.properties.moisture).toBeNull();expect(p.details.price).toBeNull();expect(p.details.properties.silica).toBe(65);expect(p.quantity).toBe(100);expect(p.unit).toBe('kg');
 });
 it('does not discard pre-existing material evidence',()=>{
  const p=resourcePayload('materials',fields,{details:{document_id:8,properties:{calorific_value:18}}});
  expect(p.details.document_id).toBe(8);expect(p.details.properties.calorific_value).toBe(18);
 });
 it('encodes optional delivery restrictions as unknown rather than zero',()=>{
  const p=resourcePayload('demands',{...fields,max_moisture:'',max_cost:'',max_distance:'',virgin_cost:'1000',priority:'1',alternatives:'bagasse, coconut_shell'});
  expect(p.details.max_cost).toBeNull();expect(p.details.max_distance).toBeNull();expect(p.details.alternatives).toEqual(['bagasse','coconut_shell']);
 });
});

describe('technical specification editing',()=>{
 it('preserves both bounds and unknown custom requirements',()=>{
  const p=resourcePayload('demands',{name:'Test',quantity:1,facility_id:1,min_moisture:'5',max_moisture:'15',min_silica:'60',max_silica:'80',min_purity:'',max_purity:'',max_cost:'',max_distance:'',virgin_cost:2000,priority:1},{details:{requirements:{calorific_value:{min:15},purity:{min:90}}}});
  expect(p.details.requirements.moisture).toEqual({min:5,max:15});expect(p.details.requirements.silica).toEqual({min:60,max:80});expect(p.details.requirements.calorific_value).toEqual({min:15});expect(p.details.requirements.purity).toBeUndefined();
 });
 it('saves hub output properties separately from input material values',()=>{
  const p=resourcePayload('hubs',{name:'Hub',facility_id:1,capacity:10,yield_ratio:.8,cost:10,emissions:1,out_moisture:'5',out_silica:'',out_purity:'98'});
  expect(p.details.output_properties).toEqual({moisture:5,silica:null,purity:98});
 });
});


it('preserves explicit null limits when an existing demand is reopened and saved',()=>{
 const p=resourcePayload('demands',{name:'Edit existing',quantity:10,facility_id:7,virgin_cost:2000,max_cost:null,max_distance:null,priority:1,min_moisture:'',max_moisture:'15'},{details:{max_cost:null,max_distance:null}});
 expect(p.details.max_cost).toBeNull();expect(p.details.max_distance).toBeNull();
 const m=resourcePayload('materials',{name:'Unknown price',quantity:10,facility_id:1,price:null,disposal_cost:0});expect(m.details.price).toBeNull();
});
