import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'road-talk-qa-'));
const output=path.join(tmp,'output');
const site='https://djnaoyaman.github.io';
const project='/bpc-site/';
const read=(name,dir=root)=>fs.readFileSync(path.join(dir,name),'utf8');
const reg=(body)=>[...body.matchAll(/<loc>(https:\/\/djnaoyaman\.github\.io\/bpc-site\/[^<]*)<\/loc>/g)].map(m=>m[1]);
const routes=reg(read('sitemap.xml'));
const publicFiles=routes.map(u=>new URL(u).pathname.slice(project.length)+'index.html');

function regenerate(source,dest){
    return spawnSync(process.execPath,[path.join(root,'scripts/build-public-pages.mjs'),'--source',source,'--output',dest],
        {encoding:'utf8',cwd:root});
}
function checkHtml(file){
    const html=read(file);
    const pathname=project+file.slice(0,-'index.html'.length);
    assert.equal([...html.matchAll(/data-mina-page=/g)].length,1,file);
    assert(html.includes('data-mina-page="'+pathname+'"'),file);
    assert.equal([...html.matchAll(/data-mina-consent/g)].length,1,file);
    assert(!/GTM-MHT3VKJ2|G-SWMYHHJG47|googletagmanager|gtag\(/.test(html),file);
    assert(html.includes('<link rel="canonical" href="'+site+pathname+'">'),file);
}

try{
    const reader=spawnSync(process.execPath,[path.join(root,'scripts/check-backpackers-reader-static.mjs')],{encoding:'utf8',cwd:root});
    assert.equal(reader.status,0,reader.stderr);
    console.log(reader.stdout);
    assert(routes.length>=510);
    assert.equal(new Set(routes).size,routes.length);
    for(const file of publicFiles)checkHtml(file);
    for(const file of ['404.html','rewrite/index.html','rewrite/costumes.html','noir/01/index.html']){
        assert(!/data-mina-page|mina-analytics\.js|GTM-MHT3VKJ2|googletagmanager/.test(read(file)),file);
    }
    const r=regenerate(root,output);
    assert.equal(r.status,0,r.stderr);
    for(const file of [...publicFiles.filter(f=>f!=='index.html'),'sitemap.xml','data/public-pages.mjs','mina-analytics.js']){
        assert.equal(read(file,output),read(file),file);
    }
    const stagedSource=path.join(tmp,'source');
    fs.mkdirSync(stagedSource);
    // Keep the checkout and the real data unchanged for the fault-injection test.
    for(const name of ['data','lib','notes','index.html','sitemap.xml','mina-analytics.js']){
        fs.symlinkSync(path.join(root,name),path.join(stagedSource,name));
    }
    for(const route of routes.filter(u=>u.includes('/journeys/vermeer-shadow/')||u.endsWith('/journeys/vermeer-light/gallery/'))){
        const rel=new URL(route).pathname.slice(project.length)+'index.html';
        if(rel.endsWith('/vermeer-shadow-24/index.html'))continue;
        const file=path.join(stagedSource,rel);
        fs.mkdirSync(path.dirname(file),{recursive:true});
        fs.symlinkSync(path.join(root,rel),file);
    }
    const bad=path.join(tmp,'must-not-exist');
    const failed=regenerate(stagedSource,bad);
    assert.notEqual(failed.status,0);
    assert.match(failed.stderr,/vermeer-shadow-24/);
    assert(!fs.existsSync(bad),'generation wrote output despite missing published episode');
    console.log('Public HTML, sitemap, full regeneration and missing sequel checks passed',routes.length);
}finally{
    fs.rmSync(tmp,{recursive:true,force:true});
}
