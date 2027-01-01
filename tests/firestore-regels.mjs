import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,collection,getDoc,getDocs,setDoc,updateDoc,query,where,serverTimestamp,Timestamp} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
const env=await initializeTestEnvironment({projectId:'demo-shelf-share',firestore:{rules:readFileSync('firestore.rules','utf8')}});
const auth=(uid,provider='google.com')=>env.authenticatedContext(uid,{firebase:{sign_in_provider:provider},email:uid+'@test.invalid',email_verified:true}).firestore();
const owner=auth('owner'),friend=auth('friend'),stranger=auth('stranger'),anon=auth('voteA','anonymous'),anon2=auth('voteB','anonymous'),guest=env.unauthenticatedContext().firestore();
const ref=(db,...p)=>doc(db,...p);
const shelf={naam:'Test',spellen:[2,3],weg:[]},group='testgroep123456789';
const projection='groepen/'+group+'/kasten/owner';
const validGame={nr:2,naam:'Test game',pmin:1,pmax:4,tmin:5,tmax:20,age:8,beschrijving:'Test',door:'owner'};
try{
 await env.withSecurityRulesDisabled(async c=>{const db=c.firestore();await Promise.all([
  setDoc(ref(db,'kasten','owner'),shelf),
  setDoc(ref(db,'kasten','friend'),{naam:'Friend',spellen:[3],weg:[]}),
  setDoc(ref(db,'groepen',group),{naam:'Testgroep',maker:'owner',leden:['owner','friend'],namen:{owner:'Owner',friend:'Friend'}}),
  setDoc(ref(db,'games','g2'),validGame),
  setDoc(ref(db,'games','g3'),{...validGame,nr:3,naam:'Test 3'}),
 ])});
 await assertSucceeds(getDoc(ref(guest,'kasten','owner')));
 await assertFails(getDocs(collection(guest,'kasten')));
 await assertSucceeds(updateDoc(ref(owner,'kasten','owner'),{zichtbaarheid:'vrienden'}));
 await assertFails(getDoc(ref(guest,'kasten','owner')));
 await assertFails(getDoc(ref(friend,'kasten','owner')));
 await assertSucceeds(setDoc(doc(owner,projection),shelf));
 await assertSucceeds(getDoc(doc(friend,projection)));
 await assertFails(getDoc(doc(stranger,projection)));
 await assertFails(getDoc(doc(anon,projection)));
 await assertFails(setDoc(doc(friend,projection),shelf));
 await assertFails(setDoc(doc(owner,projection),{...shelf,spellen:[2,3,4]}));
 await assertSucceeds(updateDoc(ref(owner,'kasten','owner'),{naam:'Updated'}));
 await assertFails(getDoc(doc(friend,projection)));
 await assertSucceeds(setDoc(doc(owner,projection),{...shelf,naam:'Updated'}));
 await assertSucceeds(getDoc(doc(friend,projection)));
 await assertSucceeds(updateDoc(ref(owner,'kasten','owner'),{zichtbaarheid:'prive'}));
 await assertFails(getDoc(doc(friend,projection)));
 await assertFails(getDoc(ref(guest,'kasten','owner')));
 await assertSucceeds(getDoc(ref(owner,'kasten','owner')));
 await assertFails(updateDoc(ref(friend,'kasten','owner'),{zichtbaarheid:'link'}));
 const pref=ref(owner,'kasten','owner','prive','voorkeuren');
 await assertSucceeds(setDoc(pref,{fav:[2],wish:[3]}));
 await assertFails(getDoc(ref(friend,'kasten','owner','prive','voorkeuren')));
 await assertFails(setDoc(ref(anon,'kasten','voteA','prive','voorkeuren'),{fav:[2]}));
 await assertFails(setDoc(pref,{fav:'wrong'}));
 await assertFails(setDoc(ref(anon,'games','g4'),{...validGame,nr:4,door:'voteA'}));
 const code='04006381333931';
 await assertSucceeds(setDoc(ref(owner,'barcodes',code),{nr:2,door:'owner',t:serverTimestamp()}));
 await assertSucceeds(getDoc(ref(guest,'barcodes',code)));
 await assertFails(getDocs(collection(guest,'barcodes')));
 await assertFails(setDoc(ref(friend,'barcodes',code),{nr:3,door:'friend',t:serverTimestamp()}));
 await assertFails(setDoc(ref(owner,'barcodes','04006381333932'),{nr:2,door:'owner',t:serverTimestamp()}));
 await assertFails(setDoc(ref(friend,'barcodes','00036000291452'),{nr:2,door:'friend',t:serverTimestamp()}));
 const id='a'.repeat(32),room={eigenaar:'owner',kandidaten:[2,3],status:'open',vervalt:Timestamp.fromMillis(Date.now()+3600000),aangemaakt:serverTimestamp()};
 await assertSucceeds(setDoc(ref(owner,'speelavonden',id),room));
 await assertFails(setDoc(ref(anon,'speelavonden','b'.repeat(32)),{...room,eigenaar:'voteA'}));
 await assertSucceeds(getDoc(ref(guest,'speelavonden',id)));
 await assertFails(getDocs(collection(guest,'speelavonden')));
 await assertSucceeds(setDoc(ref(anon,'speelavonden',id,'stemmen','voteA'),{nr:2,t:serverTimestamp()}));
 await assertSucceeds(setDoc(ref(anon,'speelavonden',id,'stemmen','voteA'),{nr:3,t:serverTimestamp()}));
 await assertFails(setDoc(ref(anon,'speelavonden',id,'stemmen','voteB'),{nr:2,t:serverTimestamp()}));
 await assertFails(setDoc(ref(anon2,'speelavonden',id,'stemmen','voteB'),{nr:9,t:serverTimestamp()}));
 await assertFails(getDocs(collection(anon,'speelavonden',id,'stemmen')));
 await assertSucceeds(getDocs(collection(owner,'speelavonden',id,'stemmen')));
 await assertFails(updateDoc(ref(friend,'speelavonden',id),{status:'gesloten',winnaar:3}));
 await assertSucceeds(updateDoc(ref(owner,'speelavonden',id),{status:'gesloten',winnaar:3}));
 await assertFails(setDoc(ref(anon,'speelavonden',id,'stemmen','voteA'),{nr:2,t:serverTimestamp()}));
 console.log('OK: echte Firestore-emulator: privacy, verouderde kopieën, voorkeuren, anonieme stemmen en barcodes.');
}finally{await env.cleanup()}
