"""Lokale Chromium-test met nagebootste Firebase; geen echte accounts of cloudschrijfacties.
Start: python tests/browser_fase1.py (Playwright en Chromium vereist).
"""
import functools
import http.server
import json
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
data=json.loads((ROOT/'data/games.json').read_text())
fixture=[{**g,"door":"owner"} for g in data+json.loads((ROOT/'data/bibliotheek.json').read_text())]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/app/'
app="export const initializeApp=x=>x;"
auth="""const user={uid:'owner',email:'tester@example.invalid',displayName:'Test',emailVerified:true};
export const getAuth=()=>({currentUser:user});export class GoogleAuthProvider{setCustomParameters(){}}
export const onAuthStateChanged=(a,cb)=>queueMicrotask(()=>cb(localStorage.getItem('mock_logout')?null:user));
export const signInWithPopup=async()=>({user});export const signInAnonymously=async()=>({user:{uid:'anon',isAnonymous:true}});export const signOut=async()=>localStorage.setItem('mock_logout','1');export const deleteUser=async()=>{};export const reauthenticateWithPopup=async()=>{};"""
firestore="const games="+json.dumps(fixture,ensure_ascii=False)+";\n"+"""
window.__reads=[];
const snap=(d,id='')=>({exists:()=>!!d,data:()=>d,id});
const docs=(rows)=>({docs:rows.map((d,i)=>snap(d,d.id||String(i)))});
export const getFirestore=()=>({});
export const doc=(_, ...p)=>({path:p.join('/')});
export const collection=(_, ...p)=>({path:p.join('/')});
export const documentId=()=> '__name__';export const where=(k,op,value)=>({k,op,value});
export const query=(c,...w)=>({...c,w});
export const getDoc=async q=>{
  window.__reads.push(q.path);
  const fail=localStorage.getItem('mock_fail');if(fail)throw {code:fail};
  if(q.path==='kasten/owner')return snap({naam:'Test shelf',spellen:[2,3],weg:[2]});
  if(q.path==='kasten/friend')return snap({naam:'Friend shelf',spellen:[4],weg:[]});
  return snap(null);
};
export const getDocs=async q=>{
 window.__reads.push({path:q.path,w:q.w||[]});
 if(q.path==='games')return docs(q.w?games.filter(g=>q.w[0].value.includes('g'+g.nr)):games);
 if(q.path==='kasten/owner/prive')return docs([{id:'data',items:{2:{u:'Private loan name',op:'2026-12-01'}}}]);
 if(q.path==='groepen')return docs([{id:'group',leden:['owner','friend'],namen:{friend:'Test friend'},maker:'owner',naam:'Game night'}]);
 return docs([]);
};
export const onSnapshot=(q,fn)=>{queueMicrotask(()=>fn(q.path.endsWith('voorkeuren')?snap(null):docs([])));return ()=>{}};export const setDoc=async()=>{};export const updateDoc=async()=>{};export const addDoc=async()=>({id:'new'});
export const deleteDoc=async()=>{};export const arrayUnion=(...a)=>a;export const arrayRemove=(...a)=>a;
export const serverTimestamp=()=>0;export const deleteField=()=>null;export const writeBatch=()=>({set(){},commit:async()=>{}});
"""
with sync_playwright() as p:
    browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if 'CHROMIUM_PATH' in os.environ else {}),args=['--no-sandbox'])
    ctx=browser.new_context(locale='en-GB',viewport={"width":390,"height":844},service_workers='allow')
    ctx.route('https://www.gstatic.com/firebasejs/**',lambda r:r.fulfill(status=200,content_type='application/javascript',headers={'Access-Control-Allow-Origin':'*'},body=app if r.request.url.endswith('firebase-app.js') else auth if r.request.url.endswith('firebase-auth.js') else firestore))
    ctx.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=''))
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    expect(page.locator('#t-alle')).to_be_visible(timeout=15000)
    expect(page.locator('#v-home')).to_be_visible()
    expect(page.locator('#sshomevote')).to_contain_text('Choose a game together')
    expect(page.locator('#t-profiel')).to_have_text('Profile')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.wait_for_function("window.SK?.CAT.length>=3")
    reads=page.evaluate("window.__reads")
    assert not any(isinstance(r,dict) and r['path']=='games' and not r['w'] for r in reads),reads
    assert sum(len(r['w'][0]['value']) for r in reads if isinstance(r,dict) and r['path']=='games')==3,reads
    cached=page.evaluate("localStorage.getItem('ss_offline_kast_v1')")
    assert 'Private loan name' not in cached
    assert 'tester@example' not in cached
    page.locator('#t-alle').click()
    page.locator('#grid [data-n="2"]').click()
    expect(page.locator('.gdata').first).to_have_text('Farm, 17th century')
    page.locator('#shc').click()
    page.locator('#ssadd').click()
    expect(page.locator('#sh-t')).to_have_text('Add game')
    page.locator('#bieb').click()
    expect(page.locator('#bq')).to_be_visible()
    expect(page.locator('#bcount')).to_have_text(f'Showing 40 of {len(fixture)} games')
    while page.locator('#bmore').is_visible():
        page.locator('#bmore').click()
    expect(page.locator('#bcount')).to_have_text(f'Showing {len(fixture)} of {len(fixture)} games')
    assert page.locator('#blist .ss-library-row').count()==len(fixture)
    expect(page.locator('#blist')).to_contain_text('Zingo')
    page.locator('#bletter').select_option('Z')
    expect(page.locator('#blist')).to_contain_text('Zingo')
    assert page.locator('#blist .ss-library-row').count()<40
    page.locator('#bq').fill('Agricola')
    expect(page.locator('#bletter')).to_have_value('')
    expect(page.locator('#blist')).to_contain_text('Agricola')
    page.locator('#bq').fill('Echoes of Time')
    expect(page.locator('#blist .ss-library-row')).to_have_count(1)
    expect(page.locator('#blist')).to_contain_text('Echoes of Time')
    page.locator('#bq').fill('Zingo')
    expect(page.locator('#blist')).to_contain_text('Zingo')
    expect(page.locator('#bmore')).to_be_hidden()
    page.locator('#bclose').click()
    assert sum(1 for r in page.evaluate("window.__reads") if isinstance(r,dict) and r['path']=='games' and not r['w'])==1
    page.locator('#ssadd').click()
    page.locator('#bieb').click()
    expect(page.locator('#bq')).to_be_visible()
    page.locator('#bclose').click()
    assert sum(1 for r in page.evaluate("window.__reads") if isinstance(r,dict) and r['path']=='games' and not r['w'])==1
    # New phase 2–4 screens, all backed by the local mock.
    page.locator('#t-profiel').click()
    expect(page.locator('#v-profiel')).to_be_visible()
    page.locator('#ssvisibility').select_option('prive')
    expect(page.locator('#showqr')).to_be_disabled()
    page.locator('#ssvisibility').select_option('link')
    expect(page.locator('#showqr')).to_be_enabled()
    page.locator('#t-alle').click()
    page.locator('#ssmanage').click()
    expect(page.locator('#v-beheer')).to_be_visible()
    page.locator('#ssbackcollection').click()
    page.locator('#ssadd').click()
    page.locator('#bieb').click()
    expect(page.locator('#bq')).to_be_visible()
    page.locator('#bq').fill('Blokus')
    expect(page.locator('[data-wish="4"]')).to_be_visible()
    page.locator('[data-wish="4"]').click()
    page.locator('#bclose').click()
    page.locator('#sswish').click()
    expect(page.locator('[data-wview="4"]')).to_be_visible()
    page.locator('#ssextraclose').click()
    page.locator('#ssadd').click()
    page.locator('#ssscan').click()
    page.locator('#sscode').fill('bad code')
    page.locator('#sslookup').click()
    expect(page.locator('#ssextraerr')).to_contain_text('Invalid barcode')
    page.locator('#sscode').fill('4006381333931')
    page.locator('#sslookup').click()
    expect(page.locator('#ssnewcode')).to_be_visible()
    page.locator('#ssextraclose').click()
    for code in ('8721184285145','0850050897392'):
        page.locator('#ssadd').click()
        page.locator('#ssscan').click()
        page.locator('#sscode').fill(code)
        page.locator('#sslookup').click()
        expect(page.locator('#sh-t')).to_have_text('Game found')
        expect(page.locator('#sh')).to_contain_text('Echoes of Time')
        expect(page.locator('#ssaddcode')).to_be_visible()
        assert page.evaluate('window.APP.OWN().some(g=>g.nr===200148)') is False
        page.locator('#ssextraclose').click()
    page.evaluate("window.ShelfExtra.startVote(window.SK.CAT.filter(g=>g.nr===3||g.nr===4))")
    expect(page.locator('#ssvstart')).to_be_enabled()
    page.locator('#ssextraclose').click()
    page.locator('#t-home').click()
    page.locator('#sshomerec').click()
    expect(page.locator('#sh-t')).to_have_text('Recommended for you')
    page.locator('#ssextraclose').click()
    page.wait_for_function("navigator.serviceWorker.controller!==null",timeout=20000)
    ctx.set_offline(True)
    page.goto(url)
    expect(page.locator('.ss-status')).to_contain_text('Offline · view only',timeout=20000)
    assert page.evaluate('window.SK.owner') is False
    expect(page.locator('#t-profiel')).to_be_hidden()
    page.locator('#t-alle').click()
    page.locator('#grid [data-n="2"]').click()
    expect(page.locator('.gdata').first).to_have_text('Farm, 17th century')
    page.locator('#shc').click()
    # Een gastlink mag nooit de laatst bewaarde eigen kast tonen.
    page.goto(url+'?k=somebody-else')
    expect(page.locator('#sswhy')).to_contain_text('No connection',timeout=20000)
    assert page.locator('#ssoff').count()==0
    ctx.set_offline(False)
    page.goto(url)
    expect(page.locator('#t-profiel')).to_be_visible()
    page.locator('#t-profiel').click()
    page.locator('#offpref').uncheck()
    assert page.evaluate("localStorage.getItem('ss_offline_kast_v1')") is None
    page.locator('#offpref').check()
    assert page.evaluate("localStorage.getItem('ss_offline_kast_v1')") is not None
    page.evaluate("localStorage.setItem('mock_fail','resource-exhausted')")
    page.reload()
    expect(page.locator('#sswhy')).to_contain_text('temporarily busy')
    page.evaluate("localStorage.removeItem('mock_fail')")
    page.reload()
    expect(page.locator('#t-profiel')).to_be_visible()
    page.locator('#t-profiel').click()
    page.locator('#langsel').select_option('fr')
    expect(page.locator('#t-profiel')).to_have_text('Profil')
    page.set_viewport_size({"width":320,"height":700})
    page.locator('#t-home').click()
    expect(page.locator('#sshomevote')).to_contain_text('Choisir un jeu ensemble')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#t-profiel').click()
    page.locator('#langsel').select_option('nl')
    expect(page.locator('#t-profiel')).to_have_text('Profiel')
    page.locator('#t-profiel').click()
    page.locator('#logout2').click()
    expect(page.locator('#login')).to_be_visible()
    assert page.evaluate("localStorage.getItem('ss_offline_kast_v1')") is None
    assert not errors,errors
    browser.close()
server.shutdown()
print('OK: echte Chromium-weergave, beperkte Firebase-queries, lazy bibliotheek, offline serviceworker, vertaling, privacy/uitloggen, foutmelding.')
