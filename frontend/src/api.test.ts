import { describe, it, expect, vi, afterEach } from 'vitest';
import { resourcePayload, escapeCsvCell, buildCsv, parseCsvFilename, downloadCsv } from './api';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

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

describe('CSV utilities and downloadCsv', () => {
  it('escapes commas, quotation marks, newlines, nullish values, and formula prefixes', () => {
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(undefined)).toBe('');
    expect(escapeCsvCell(42.5)).toBe('42.5');
    expect(escapeCsvCell('Rice husk, Grade A')).toBe('"Rice husk, Grade A"');
    expect(escapeCsvCell('Batch "Q1"')).toBe('"Batch ""Q1"""');
    expect(escapeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
    expect(escapeCsvCell('Line 1\r\n"Quoted", item')).toBe('"Line 1\r\n""Quoted"", item"');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
  });

  it('builds RFC 4180 CSV with explicit or inferred headers and special characters', () => {
    const csv = buildCsv([
      { material: 'Rice husk, Grade A', notes: 'Line 1\n"Dry"', tonnes: 120 },
      { material: 'Steel slag', notes: null, tonnes: 45, extra: 'ok' },
    ]);
    expect(csv).toBe(
      'material,notes,tonnes,extra\r\n' +
      '"Rice husk, Grade A","Line 1\n""Dry""",120,\r\n' +
      'Steel slag,,45,ok'
    );
    expect(buildCsv([])).toBe('');
  });

  it('parses filenames cleanly from Content-Disposition headers', () => {
    expect(parseCsvFilename('attachment; filename="symbionet-allocations.csv"')).toBe('symbionet-allocations.csv');
    expect(parseCsvFilename("attachment; filename*=UTF-8''custom%20report.csv")).toBe('custom report.csv');
    expect(parseCsvFilename('attachment; filename="../nested/impact"')).toBe('impact.csv');
    expect(parseCsvFilename(null, 'fallback.csv')).toBe('fallback.csv');
  });

  function stubDomDownload() {
    const clicked: { href: string; download: string }[] = [];
    const anchor = {
      href: '',
      download: '',
      style: { display: '' },
      click: () => clicked.push({ href: anchor.href, download: anchor.download }),
    };
    vi.stubGlobal('document', {
      createElement: () => anchor,
      body: { appendChild: () => {}, removeChild: () => {} },
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-csv');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    return clicked;
  }

  it('downloads CSV from an API endpoint using Content-Disposition filename and surfaces server errors', async () => {
    const clicked = stubDomDownload();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-disposition': 'attachment; filename="symbionet-impact.csv"' }),
      blob: async () => new Blob(['a,b\r\n1,2'], { type: 'text/csv' }),
    }));

    const name = await downloadCsv('/reports/impact');
    expect(name).toBe('symbionet-impact.csv');
    expect(clicked).toEqual([{ href: 'blob:mock-csv', download: 'symbionet-impact.csv' }]);

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ detail: 'Run an optimization first' }),
    }));
    await expect(downloadCsv('/reports/allocations')).rejects.toThrow('Run an optimization first');
  });

  it('serializes client-side rows with commas, quotes, and newlines into a CSV Blob download', async () => {
    const clicked = stubDomDownload();
    let capturedBlob: Blob | undefined;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((b: Blob | MediaSource) => {
      capturedBlob = b as Blob;
      return 'blob:client-csv';
    });

    const name = await downloadCsv(
      [{ name: 'Kaveri, Mill "1"', comment: 'Moisture 8%\nVerified' }],
      { filename: 'custom-rows.csv' }
    );
    expect(name).toBe('custom-rows.csv');
    expect(clicked).toEqual([{ href: 'blob:client-csv', download: 'custom-rows.csv' }]);
    expect(await capturedBlob!.text()).toBe('name,comment\r\n"Kaveri, Mill ""1""","Moisture 8%\nVerified"');
  });
});
