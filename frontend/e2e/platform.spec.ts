import {test,expect} from '@playwright/test';
import path from 'node:path';
const evidence=path.resolve('../evidence');
async function login(page:any,role='admin'){
 await page.goto('/');await page.getByLabel('Email',{exact:true}).fill(role+'@symbionet.demo');await page.getByLabel('Password',{exact:true}).fill('Demo-Resolute-2026!');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page.getByRole('heading',{name:'A connected industrial future.'})).toBeVisible();
}
test('complete jury workflow and screenshots',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await login(page);await expect(page.getByRole('heading',{name:'Resource exchange opportunities'})).toBeVisible();await expect(page.locator('main .loading')).toHaveCount(0);await page.screenshot({path:path.join(evidence,'dashboard.png'),fullPage:true});
 await page.getByRole('link',{name:'Material inventory',exact:true}).click();await page.getByRole('button',{name:'Add material',exact:true}).click();
 await page.getByLabel('Name',{exact:true}).fill('Jury demo rice husk');await page.getByLabel('Source facility',{exact:true}).selectOption('1');await page.getByLabel('Price (₹/t)',{exact:true}).fill('450');await page.getByLabel('Moisture (%) — blank if unknown',{exact:true}).fill('8');await page.getByLabel('Contamination status',{exact:true}).selectOption('none');await page.screenshot({path:path.join(evidence,'material-registration.png')});await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.getByRole('link',{name:'Resource demands',exact:true}).click();await page.getByRole('button',{name:'Add demand',exact:true}).click();await page.getByLabel('Name',{exact:true}).fill('Jury demo requirement');await page.getByLabel('Source facility',{exact:true}).selectOption('7');await page.getByLabel('Intended application',{exact:true}).fill('biomass energy');await page.getByLabel('Maximum moisture (%)',{exact:true}).fill('15');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.getByRole('link',{name:'Material intelligence',exact:true}).click();await page.getByRole('button',{name:'Analyze material',exact:true}).click();await expect(page.getByText('TF-IDF offline similarity',{exact:true})).toBeVisible();await page.screenshot({path:path.join(evidence,'material-intelligence.png'),fullPage:true});
 await page.getByRole('link',{name:'Smart matching',exact:true}).click();await page.getByLabel('Screening filter').selectOption('eligible');await expect(page.locator('tbody tr').first()).toBeVisible();await page.screenshot({path:path.join(evidence,'recommendations.png'),fullPage:true});await page.getByRole('button',{name:/Inspect /}).first().click();await page.getByRole('button',{name:'Request exchange',exact:true}).click();await expect(page.getByText('Exchange requested. Continue in Exchanges & review.')).toBeVisible();await page.getByRole('button',{name:'Close dialog'}).click();
 await page.getByRole('link',{name:/Network optimizer/}).click();await page.getByRole('button',{name:'Run optimization',exact:true}).click();await expect(page.getByText('OPTIMAL',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Selected allocations'})).toBeVisible();await expect(page.getByRole('button',{name:'Run optimization',exact:true})).toBeEnabled();await expect(page.locator('.react-flow__node').first()).toBeVisible();await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(evidence,'optimizer.png'),fullPage:true});await page.screenshot({path:path.join(evidence,'baseline-comparison.png')});await page.getByRole('button',{name:'Run known-solution benchmark'}).click();await expect(page.getByRole('dialog').getByText('20 t',{exact:true})).toBeVisible();await page.screenshot({path:path.join(evidence,'controlled-benchmark.png')});await page.getByRole('button',{name:'Close dialog'}).click();
 const before=await page.getByText('Secondary material delivered',{exact:true}).locator('..').innerText();await page.locator('input[type=range]').fill('0.2');await page.getByRole('button',{name:'Run optimization',exact:true}).click();await expect.poll(async()=>await page.getByText('Secondary material delivered',{exact:true}).locator('..').innerText()).not.toBe(before);
 await page.getByRole('link',{name:'Knowledge graph',exact:true}).click();await expect(page.getByRole('heading',{name:'Every resource has a relationship.'})).toBeVisible();await expect(page.locator('.loading')).toHaveCount(0);await expect(page.locator('.react-flow__node').first()).toBeVisible();await page.getByLabel('Graph material').selectOption('rice_husk');await expect(page.locator('.react-flow__node').first()).toBeVisible();await page.screenshot({path:path.join(evidence,'knowledge-graph.png'),fullPage:true});
 await page.getByRole('link',{name:'Exchanges & review',exact:true}).click();await page.locator('tbody .row-title').first().click();for(const state of ['counterparty accepted','technical review','approved','in progress','completed']){await page.getByLabel('Review / transition comment').fill('Simulated jury review; all industrial validation remains outstanding.');await page.getByRole('button',{name:state,exact:true}).click();await expect(page.getByRole('dialog').locator('.badge').first()).toHaveText(state)}await page.screenshot({path:path.join(evidence,'exchange-review.png'),fullPage:true});await page.getByRole('button',{name:'Close dialog'}).click();
 await page.getByRole('link',{name:'Forecasts',exact:true}).click();await expect(page.getByRole('heading',{name:'Planning outlook'})).toBeVisible();await page.screenshot({path:path.join(evidence,'forecasts.png'),fullPage:true});
 await page.getByRole('link',{name:'Reports',exact:true}).click();const downloadPromise=page.waitForEvent('download');await page.getByRole('link',{name:/Latest allocation plan/}).click();const download=await downloadPromise;await download.saveAs(path.join(evidence,'allocation-export.csv'));
 expect(errors).toEqual([]);
});
test('responsive navigation, Tamil selection and all workspaces',async({page})=>{
 await login(page);
 for(const label of ['Organisations','Facilities','Transformation hubs','Logistics','Impact','Verification','Notifications','Settings','Administration','Help & methodology']){
   await page.getByRole('link',{name:label,exact:true}).click();await expect(page.locator('main h1')).toBeVisible();await expect(page.getByRole('alert')).toHaveCount(0);
 }
 await page.setViewportSize({width:390,height:844});await page.goto('/app');await expect(page.getByRole('heading',{name:'A connected industrial future.'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();await page.screenshot({path:path.join(evidence,'mobile-dashboard.png'),fullPage:true});await page.getByRole('button',{name:'Toggle navigation'}).click();await page.getByRole('link',{name:'Material inventory',exact:true}).click();await expect(page.getByRole('heading',{name:'Material inventory',exact:true})).toBeVisible();await page.getByLabel('Language').selectOption('ta');await expect(page.getByRole('heading',{name:'பொருள் இருப்பு'})).toBeVisible();
});

test('technical demand bounds, optional budgets and unknown-use review integrate end to end',async({page})=>{
 await login(page);
 const name='Technical bounds '+Date.now();
 await page.getByRole('link',{name:'Resource demands',exact:true}).click();await page.getByRole('button',{name:'Add demand',exact:true}).click();
 await page.getByLabel('Name',{exact:true}).fill(name);await page.getByLabel('Source facility',{exact:true}).selectOption('7');
 await page.getByLabel('Intended application',{exact:true}).fill('biomass energy');
 for(const [label,value] of [['Minimum moisture (%)','5'],['Maximum moisture (%)','15'],['Minimum silica (%)','60'],['Maximum silica (%)','80'],['Minimum purity (%)','90'],['Maximum purity (%)','98']])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByLabel('Maximum delivered cost (₹/t)',{exact:true}).fill('');await page.getByLabel('Maximum distance (km)',{exact:true}).fill('');
 await page.screenshot({path:path.join(evidence,'technical-requirements.png')});
 const saved=page.waitForResponse(r=>r.url().endsWith('/api/v1/resources/demands')&&r.request().method()==='POST');await page.getByRole('button',{name:'Save',exact:true}).click();const demand=await (await saved).json();
 expect(demand.details.requirements.silica).toEqual({min:60,max:80});expect(demand.details.max_cost).toBeNull();await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.getByLabel('Search records').fill(name);await expect(page.locator('tbody tr')).toHaveCount(1);await page.getByRole('button',{name:'Edit',exact:true}).click();await page.getByLabel('Intended application',{exact:true}).fill('Novel unreviewed formulation');const editedResponse=page.waitForResponse(r=>r.url().endsWith('/api/v1/resources/demands/'+demand.id)&&r.request().method()==='PUT');await page.getByRole('button',{name:'Save',exact:true}).click();const edited=await (await editedResponse).json();expect(edited.details.max_cost).toBeNull();expect(edited.details.max_distance).toBeNull();await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.getByRole('link',{name:'Smart matching',exact:true}).click();await page.getByLabel('Screening filter').selectOption('requires_expert_review');await page.locator('tbody tr').filter({hasText:name}).first().getByRole('button').click();await expect(page.getByText('Intended application has no curated demonstration rule; independent expert review is required',{exact:true})).toBeVisible();await page.screenshot({path:path.join(evidence,'application-review.png')});await page.getByRole('button',{name:'Close dialog'}).click();
 await page.getByRole('link',{name:'Transformation hubs',exact:true}).click();await page.getByRole('button',{name:'Add hub',exact:true}).click();await page.getByLabel('Name',{exact:true}).fill('Evidence hub '+Date.now());await page.getByLabel('Source facility',{exact:true}).selectOption('13');await page.getByLabel('Output moisture (%) - blank if unknown',{exact:true}).fill('5');
 const hubResponse=page.waitForResponse(r=>r.url().endsWith('/api/v1/resources/hubs')&&r.request().method()==='POST');await page.getByRole('button',{name:'Save',exact:true}).click();const hub=await (await hubResponse).json();expect(hub.details.output_properties.moisture).toBe(5);
});

test('forecast month handoff creates a saved planning scenario without inventing inventory',async({page})=>{
 await login(page);await page.getByRole('link',{name:'Forecasts',exact:true}).click();
 await page.getByRole('link',{name:'Plan this month',exact:true}).first().click();
 await expect(page.getByLabel('Forecast category (optional)',{exact:true})).toHaveValue('rice_husk');
 await expect(page.getByLabel('Planning month',{exact:true})).toHaveValue('2026-12');
 await page.getByRole('button',{name:'Run optimization',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Forecast planning · 2026-12'})).toBeVisible();
 await expect(page.getByText('OPTIMAL',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Run optimization',exact:true})).toBeEnabled();await expect(page.locator('.react-flow__node').first()).toBeVisible();await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(evidence,'forecast-planning.png')});
 await page.getByRole('heading',{name:'Selected allocations'}).locator('..').locator('..').getByRole('button').first().click();
 await expect(page.getByRole('dialog').getByText('Forecast planning only. Use Smart matching to request an exchange against current screened inventory.')).toBeVisible();
 await expect(page.getByRole('dialog').getByRole('button',{name:'Request exchange',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Close dialog'}).click();
 await page.getByLabel('Planning month',{exact:true}).selectOption('2027-01');
 const response=page.waitForResponse(r=>r.url().endsWith('/api/v1/optimization')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'Run optimization',exact:true}).click();
 const result=await (await response).json();expect(result.optimized.allocations).toEqual([]);
 await expect(page.getByRole('heading',{name:'Forecast planning · 2027-01'})).toBeVisible();
});
