commande._visible = voircommande;
preparation._visible = voirpreparation;
formation._visible = voirformation;
enclenchement._visible = voirenclenchement;
controle._visible = voircontrole;
destructiona._visible = voirdestructiona & !exkpg;
destructiona2._visible = voirdestructiona & exkpg;
destructionm._visible = voirdestructionm;
sccom._visible = voircommande & surc;
scenc._visible = voirenclenchement & surc;
sccont._visible = voircontrole & surc;
csprep._visible = voirpreparation & surc;
csfor._visible = voirformation & surc;
csda._visible = voirdestructiona & surc & !exkpg;
csda2._visible = voirdestructiona & surc & exkpg;
csdm._visible = voirdestructionm & surc;
destructiona.pointa._visible = voirdestructionm;
destructiona2.pointb._visible = voirdestructionm;
x = !voircommande & !voirpreparation & !voirformation & !voirenclenchement & !voircontrole & !voirdestructionm & !voirdestructiona;
vyeff.gotoAndPlay(x + 1);
vycde.gotoAndPlay(voircommande + 1);
vypre.gotoAndPlay(voirpreparation + 1);
vyfor.gotoAndPlay(voirformation + 1);
vyenc.gotoAndPlay(voirenclenchement + 1);
vyctl.gotoAndPlay(voircontrole + 1);
vydm.gotoAndPlay(voirdestructionm + 1);
vyda.gotoAndPlay(voirdestructiona + 1);
vys0.gotoAndPlay((!surc & !surt) + 1);
vysc.gotoAndPlay(surc + 1);
Sdi._visible = !diag and !asndiag;
Satr._visible = atr5 & !bnatr;
T = int(getTimer() / 1000);
if(4 < (getTimer() - auxpulse) / 100)
{
   auxpulse = getTimer();
   pulse = !pulse;
}
rbnabp = xrbnabp or xxrbnabp or brbnabp;
rbnab = xrbnab or xxrbnab or brbnab;
rbnac = xrbnac or xxrbnac or brbnac;
rbnas = xbnas or xxbnas or bnas;
if(!pd)
{
   auxpd = T;
}
pd1 = 5 < T - auxpd;
if(pd1)
{
   auxpd1 = T;
}
kpd1 = !pd1 & T - auxpd1 < 2;
if(auxkpg1)
{
   auxkpg = T;
}
kpg1 = T - auxkpg < 1;
if(kag3d || kag3g)
{
   auxdiag = T;
}
diag = T - auxdiag < 6;
aleap1 = cleap1 & (aleap1 || mn1h);
if(!(cleap1 & !aleap1))
{
   auxmnb = T;
   mn1b = false;
}
delta = T - auxmnb;
mn1h = 20 < delta;
if(deltam < delta)
{
   deltam = delta;
   auxmnd = deltam + T;
}
if(delta < deltam)
{
   auxmne = auxmnd - t;
}
if(auxmne < 0)
{
   auxmne = 0;
   deltam = 0;
}
mn1b = deltam == 0;
destructionm.minuterieclip.gotoAndStop(12 - int((delta + auxmne) * 12 / 20));
if(bnatr)
{
   auxatr = T;
}
atr5 = T - auxatr < 10;
ritac2 = ritac;
ritab2 = ritab;
xo = (citab & cag3 || citac & !cag3 & !citab) & pacommande;
xf = rv5 & kpg1 & !(ritab & tpab) || (zap1 || !zap1 & seap1) & (rbnab & ritab || rbnac & ritac) & red;
xf &= !paferme;
eit1 = eit1 & (xo || !xf) || !xf & xo;
ritab = eit1 & cag3 & (ritab || citab);
ritab &= !parit;
ritac = eit1 & !cag3 & (ritac || citac & !citab);
ritac &= !parit;
citac = !ritac2 & (rec & rbnac || citac & !(rbnac & red));
citac &= !pacit;
citab = !ritab2 & (rec & rbnab || citab & !(rbnab & red) || !rbn & ctpab & tpab);
citab &= !pacit;
ctpab = !(tpab & (citab || ritab) || !tpab & rbnabp & red) & (ctpab || rbnabp & rec);
ctpab &= !pacit;
tpab = !(!ctpab & rbnabp & red) & (tpab & (ritab || citab) || ctpab & !citac);
x = rbnab || rbnabp || rbnac;
rec = rec & x || !red & (rbnab & !citab & !ritab || rbnac & !citac & !ritac || rbnabp & !ctpab & !tpab);
red = red & x || !rec & (rbnab & (citab || ritab) || rbnac & (citac || ritac) || rbnabp & (ctpab || tpab));
kit1 = eit1 & fc1 & (kag3g || kag3d) & (tpab & ritab || rv5 & !kpg1 & (ritab || ritac));
x = (rv5 || atr5) & tr5i & !pacag;
cag3 = cag3 & (!(x & citac) || citab) || !citac & x & citab;
tr5i = !eit1 & (tr5i || rv5 || atr5);
if(!cag3)
{
   auxkagd = T;
}
if(cag3)
{
   auxkagg = T;
}
kag3d = cag3 & 4 < T - auxkagd & klmd;
kag3g = !cag3 & 4 < T - auxkagg & klmg;
auxkpg1 = !exkpg & !rv5 & (kpd1 || kpg1 & eit1) or exkpg & (!rv5 & kpd1 or kpg1 & eit1 and (!tpab or !ritab));
seap1 = !eit1 || seap1 & !kit1 || cleap1 & aleap1 & mn1b;
cleap1 = !fc1 & (cleap1 & eit1 || !zap1 & !seap1 & red & (rbnab & ritab || rbnac & ritac));
vfc1.gotoAndPlay(!fc1 + 1);
vagg.gotoAndPlay((testag & kag3g) + 1);
vagd.gotoAndPlay((testag & kag3d) + 1);
vkit.gotoAndPlay(!kit1 + 1);
vjzap.gotoAndPlay(zap1 + 1);
vrzap.gotoAndPlay((!zap1 & (!seap1 || seap1 & (!eit1 || eit1 & pulse))) + 1);
vrcz.gotoAndPlay(!rv5 + 1);
vrdz.gotoAndPlay((!rv5 & cag3) + 1);
vrgz.gotoAndPlay((!rv5 & !cag3) + 1);
vjcz.gotoAndPlay((rv5 & (!tr5i || tr5i & testz)) + 1);
vjdz.gotoAndPlay((rv5 & (!tr5i || tr5i & testz) & cag3) + 1);
vjgz.gotoAndPlay((rv5 & (!tr5i || tr5i & testz) & !cag3) + 1);
asndiag = !diag and asndiag or rbnas;
vdiag.gotoAndPlay((!diag and (!asndiag or asndiag and pulse)) + 1);
vatr.gotoAndPlay((atr5 & !bnatr) + 1);
vac.gotoAndPlay((ritac || !ritac & citac & pulse) + 1);
vab.gotoAndPlay((!tpab & (ritab || !ritab & citab & pulse)) + 1);
vabp.gotoAndPlay((!tpab & ctpab & pulse || tpab & (ritab || !ritab & citab & pulse)) + 1);
clipzap.gotoAndPlay(zap1 + 1);
cliprv5.gotoAndPlay(rv5 + 1);
cliprv11.gotoAndPlay(rv11 + 1);
cliprv13.gotoAndPlay(rv13 + 1);
clipklmg.gotoAndPlay(!klmg + 1);
clipklmd.gotoAndPlay(!klmd + 1);
npd.gotoAndPlay(!pd1 + 1);
if(voircommande)
{
   commande.rbnab1.gotoAndPlay(!rbnab + 1);
   commande.rbnab2.gotoAndPlay(!rbnab + 1);
   commande.rbnab3.gotoAndPlay(!rbnab + 1);
   commande.rbnab4.gotoAndPlay(!rbnab + 1);
   commande.rbnabp1.gotoAndPlay(!rbnabp + 1);
   commande.rbnabp2.gotoAndPlay(!rbnabp + 1);
   commande.rbnabp3.gotoAndPlay(!rbnabp + 1);
   commande.rbnabp4.gotoAndPlay(!rbnabp + 1);
   commande.rbnabp5.gotoAndPlay(!rbnabp + 1);
   commande.rbnac1.gotoAndPlay(!rbnac + 1);
   commande.rbnac2.gotoAndPlay(!rbnac + 1);
   commande.rbnac3.gotoAndPlay(!rbnac + 1);
   commande.rbnac4.gotoAndPlay(!rbnac + 1);
   commande.rec1.gotoAndPlay(!rec + 1);
   commande.rec2.gotoAndPlay(!rec + 1);
   commande.rec3.gotoAndPlay(!rec + 1);
   commande.red1.gotoAndPlay(!red + 1);
   commande.red2.gotoAndPlay(!red + 1);
   commande.red3.gotoAndPlay(!red + 1);
   commande.citab1.gotoAndPlay(!citab + 1);
   commande.citab2.gotoAndPlay(!citab + 1);
   commande.citab3.gotoAndPlay(!citab + 1);
   commande.citab4.gotoAndPlay(!citab + 1);
   commande.citab5.gotoAndPlay(!citab + 1);
   commande.ritab1.gotoAndPlay(!ritab + 1);
   commande.ritab2.gotoAndPlay(!ritab + 1);
   commande.ritab3.gotoAndPlay(!ritab + 1);
   commande.ritab4.gotoAndPlay(!ritab + 1);
   commande.ritab5.gotoAndPlay(!ritab + 1);
   commande.citac1.gotoAndPlay(!citac + 1);
   commande.citac2.gotoAndPlay(!citac + 1);
   commande.citac3.gotoAndPlay(!citac + 1);
   commande.citac4.gotoAndPlay(!citac + 1);
   commande.ritac1.gotoAndPlay(!ritac + 1);
   commande.ritac2.gotoAndPlay(!ritac + 1);
   commande.ritac3.gotoAndPlay(!ritac + 1);
   commande.ctpab1.gotoAndPlay(!ctpab + 1);
   commande.ctpab2.gotoAndPlay(!ctpab + 1);
   commande.ctpab3.gotoAndPlay(!ctpab + 1);
   commande.ctpab4.gotoAndPlay(!ctpab + 1);
   commande.ctpab5.gotoAndPlay(!ctpab + 1);
   commande.ctpab6.gotoAndPlay(!ctpab + 1);
   commande.tpab1.gotoAndPlay(!tpab + 1);
   commande.tpab2.gotoAndPlay(!tpab + 1);
   commande.tpab3.gotoAndPlay(!tpab + 1);
   commande.tpab4.gotoAndPlay(!tpab + 1);
   commande.tpab5.gotoAndPlay(!tpab + 1);
   commande.tpab6.gotoAndPlay(!tpab + 1);
   commande.tpab7.gotoAndPlay(!tpab + 1);
}
if(voirpreparation)
{
   preparation.atr5.gotoAndPlay(!atr5 + 1);
   preparation.tr5i.gotoAndPlay(!tr5i + 1);
   preparation.rv5.gotoAndPlay(!rv5 + 1);
   preparation.cag3.gotoAndPlay(cag3 + 1);
   preparation.citab.gotoAndPlay(!citab + 1);
   preparation.citac.gotoAndPlay(!citac + 1);
}
if(voirformation)
{
   formation.cag3.gotoAndPlay(cag3 + 1);
   formation.ritab.gotoAndPlay(!ritab + 1);
   formation.ritac.gotoAndPlay(!ritac + 1);
   formation.citac1.gotoAndPlay(!citac + 1);
   formation.citac2.gotoAndPlay(!citac + 1);
   formation.citab1.gotoAndPlay(!citab + 1);
   formation.citab2.gotoAndPlay(!citab + 1);
   formation.eit11.gotoAndPlay(eit1 + 1);
   formation.eit12.gotoAndPlay(eit1 + 1);
}
if(voirenclenchement)
{
   enclenchement.atr5.gotoAndPlay(!atr5 + 1);
   enclenchement.tr5i.gotoAndPlay(!tr5i + 1);
   enclenchement.rv5.gotoAndPlay(!rv5 + 1);
   enclenchement.eit1.gotoAndPlay(eit1 + 1);
}
if(voircontrole)
{
   controle.kit11.gotoAndPlay(!kit1 + 1);
   controle.kit12.gotoAndPlay(!kit1 + 1);
   controle.kit13.gotoAndPlay(!kit1 + 1);
   controle.ritab1.gotoAndPlay(!ritab + 1);
   controle.ritab2.gotoAndPlay(!ritab + 1);
   controle.rv5.gotoAndPlay(!rv5 + 1);
   controle.eit1.gotoAndPlay(eit1 + 1);
   controle.ritac.gotoAndPlay(!ritac + 1);
   controle.kpg1.gotoAndPlay(!kpg1 + 1);
   controle.kag3d.gotoAndPlay(!kag3d + 1);
   controle.kag3g.gotoAndPlay(!kag3g + 1);
   controle.fc1.gotoAndPlay(!fc1 + 1);
   controle.tpab.gotoAndPlay(!tpab + 1);
}
if(voirdestructiona)
{
   destructiona.rv51.gotoAndPlay(!rv5 + 1);
   destructiona.rv52.gotoAndPlay(!rv5 + 1);
   destructiona.pd11.gotoAndPlay(!pd1 + 1);
   destructiona.pd12.gotoAndPlay(!pd1 + 1);
   destructiona.kpg11.gotoAndPlay(!kpg1 + 1);
   destructiona.kpg12.gotoAndPlay(!kpg1 + 1);
   destructiona.kpg13.gotoAndPlay(!kpg1 + 1);
   destructiona.eit1.gotoAndPlay(eit1 + 1);
   destructiona.ritab.gotoAndPlay(!ritab + 1);
   destructiona.kpd1.gotoAndPlay(!kpd1 + 1);
   destructiona.tpab.gotoAndPlay(!tpab + 1);
   destructiona2.rv51.gotoAndPlay(!rv5 + 1);
   destructiona2.rv52.gotoAndPlay(!rv5 + 1);
   destructiona2.pd11.gotoAndPlay(!pd1 + 1);
   destructiona2.pd12.gotoAndPlay(!pd1 + 1);
   destructiona2.kpg12.gotoAndPlay(!kpg1 + 1);
   destructiona2.kpg13.gotoAndPlay(!kpg1 + 1);
   destructiona2.eit1.gotoAndPlay(eit1 + 1);
   destructiona2.ritab.gotoAndPlay(!ritab + 1);
   destructiona2.ritab1.gotoAndPlay(!ritab + 1);
   destructiona2.kpd1.gotoAndPlay(!kpd1 + 1);
   destructiona2.tpab.gotoAndPlay(!tpab + 1);
   destructiona2.tpab1.gotoAndPlay(!tpab + 1);
}
if(voirdestructionm)
{
   destructionm.eit1.gotoAndPlay(eit1 + 1);
   destructionm.ritab.gotoAndPlay(!ritab + 1);
   destructionm.rbnab.gotoAndPlay(!rbnab + 1);
   destructionm.ritac.gotoAndPlay(!ritac + 1);
   destructionm.rbnac.gotoAndPlay(!rbnac + 1);
   destructionm.fc1.gotoAndPlay(!fc1 + 1);
   destructionm.kit1.gotoAndPlay(!kit1 + 1);
   destructionm.zap1.gotoAndPlay(!zap1 + 1);
   destructionm.red.gotoAndPlay(!red + 1);
   destructionm.mn1.gotoAndPlay(!mn1 + 1);
   destructionm.aleap1.gotoAndPlay(!aleap1 + 1);
   destructionm.seap11.gotoAndPlay(!seap1 + 1);
   destructionm.seap12.gotoAndPlay(!seap1 + 1);
   destructionm.cleap11.gotoAndPlay(!cleap1 + 1);
   destructionm.cleap12.gotoAndPlay(!cleap1 + 1);
   destructionm.cleap13.gotoAndPlay(!cleap1 + 1);
}
inteito._visible = !pacommande and voirformation;
intcit1._visible = pacit and voircommande;
intcit2._visible = pacit and voircommande;
intctp._visible = pacit and voircommande;
intcag._visible = pacag and voirpreparation;
intrit1._visible = parit and voirformation;
intrit2._visible = parit and voirformation;
inteitf._visible = paferme and (voirdestructiona || voirdestructionm);
if(surc)
{
   if(voircommande)
   {
      sccom.scrbnac._visible = rbnac;
      sccom.scrbnab._visible = rbnab;
      sccom.scrbntp._visible = rbnabp;
      sccom.scvtac1._visible = citac;
      sccom.scvtac2._visible = ritac;
      sccom.scvttp1._visible = ctpab and !tpab;
      sccom.scvttp2._visible = tpab & citab;
      sccom.scvttp3._visible = tpab & ritab;
      sccom.scvtab1._visible = !tpab & citab;
      sccom.scvtab2._visible = !tpab & ritab;
      sccom.scvtab3._visible = citab;
      sccom.scvtab4._visible = ritab;
      sccom.screc._visible = rec;
      sccom.scred._visible = red;
      sccom.screcab1._visible = rbnab & (red or rec);
      sccom.screcac1._visible = rbnac & (red or rec);
      sccom.screctp1._visible = rbnabp & (red or rec);
      sccom.screcab2._visible = rbnab & rec & !citab & !ritab;
      sccom.screcac2._visible = rbnac & rec & !citac & !ritac;
      sccom.screctp2._visible = rbnabp & rec & !ctpab & !tpab;
      sccom.screc1._visible = rec and (rbnab & !citab & !ritab or rbnac & !citac & !ritac or rbnabp & !ctpab & !tpab);
      sccom.scredac2._visible = rbnac & red & !citac & ritac;
      sccom.scredac1._visible = rbnac & red & citac & !ritac;
      sccom.scredab2._visible = rbnab & red & !citab & ritab;
      sccom.scredab1._visible = rbnab & red & citab & !ritab;
      sccom.scredtp2._visible = rbnabp & red & !ctpab & tpab;
      sccom.scredtp1._visible = rbnabp & red & ctpab & !tpab;
      sccom.scred1._visible = red and (rbnab & (citab or ritab) or rbnac & (citac or ritac) or rbnabp & (ctpab or tpab));
      sccom.sccitab._visible = citab;
      sccom.sccitac._visible = citac;
      sccom.scctp._visible = ctpab;
      sccom.sccitab2._visible = rbnab & rec & !citab & !ritab;
      sccom.sccitac2._visible = rbnac & rec & !citac & !ritac;
      sccom.scctp2._visible = rbnabp & rec & !ctpab & !tpab;
      sccom.sccitac3._visible = citac & ritac;
      sccom.sccitab3._visible = citab and ritab;
      sccom.scctp3._visible = ctpab and tpab and citab;
      sccom.scctp4._visible = ctpab and tpab and ritab;
      sccom.scctp5._visible = ctpab and tpab & !ritab and !rbnab;
      sccom.sccitac4._visible = citac & red & rbnac;
      sccom.sccitab4._visible = citab & red & rbnab;
      sccom.sctp1._visible = tpab & citab;
      sccom.sctp2._visible = tpab & ritab;
      sccom.sctp3._visible = tpab & ctpab;
      sccom.sctp4._visible = !citac & ctpab;
      sccom.sctp5._visible = red & rbnabp & !ctpab & tpab;
      sccom.scctp9._visible = red & rbnabp & !tpab & ctpab;
   }
   if(voircontrole)
   {
      sccont.sckit._visible = kit1;
      sccont.sckagg._visible = kit1 & kag3g;
      sccont.sckagd._visible = kit1 & kag3d;
      sccont.sckit1._visible = kit1 & tpab & ritab;
      sccont.sckit3._visible = kit1 & ritab & rv5;
      sccont.sckit2._visible = kit1 & ritac & !kpg1;
   }
   if(voirenclenchement)
   {
      scenc.scenc1._visible = tr5i;
      scenc.scenc2._visible = tr5i & rv5;
      scenc.scenc3._visible = tr5i & atr5;
   }
   if(voirpreparation)
   {
      csprep.sccag1._visible = tr5i & rv5 & (citac or citab);
      csprep.sccag2._visible = tr5i & atr5 & (citac or citab);
      csprep.sccag3._visible = tr5i & (rv5 or atr5) & citac;
      csprep.sccag4._visible = tr5i & (rv5 or atr5) & citab;
   }
   if(voirformation)
   {
      csfor.sceito1._visible = citab & cag3 or citac & !cag3 & !citab;
      csfor.sceito3._visible = citac & !citab & !cag3;
      csfor.sceito2._visible = citab & cag3;
      csfor.scritab1._visible = ritab;
      csfor.scritac1._visible = ritac;
      csfor.scritab2._visible = citab & cag3 & eit1;
      csfor.scritac2._visible = citac & !citab & !cag3 & eit1;
   }
   if(voirdestructiona & !exkpg)
   {
      csda.scpd1._visible = pd1;
      csda.scpd2._visible = kpd1;
      csda.sckpg1._visible = !rv5 & eit1 & kpg1;
      csda.sckpg2._visible = !rv5 & kpd1;
      csda.sckpg3._visible = !(!rv5 & (kpd1 or eit1)) & kpg1;
      csda.sceitf1._visible = rv5 & kpg1 & !ritab;
      csda.sceitf2._visible = rv5 & kpg1 & !tpab;
      csda.pointa._visible = voirdestructionm;
   }
   if(voirdestructiona & exkpg)
   {
      csda2.scpd3._visible = pd1;
      csda2.scpd4._visible = kpd1;
      csda2.sceitf3._visible = rv5 & kpg1 & !ritab;
      csda2.sceitf4._visible = rv5 & kpg1 & !tpab;
      csda2.sckpg4._visible = eit1 & kpg1 & !tpab;
      csda2.sckpg5._visible = eit1 & kpg1 & !ritab;
      csda2.sckpg6._visible = !rv5 & kpd1;
      csda2.sckpg7._visible = !(kpd1 & !rv5 or eit1 & (!ritab or !tpab)) & kpg1;
   }
   if(voirdestructionm)
   {
      csdm.sceitf3._visible = (zap1 or !zap1 & seap1) & (ritab & rbnab or ritac & rbnac) & red;
      csdm.sceitf4._visible = zap1 & (ritab & rbnab or ritac & rbnac) & red;
      csdm.sceitf5._visible = !zap1 & seap1 & (ritab & rbnab or ritac & rbnac) & red;
      csdm.sceitf6._visible = (zap1 or !zap1 & (seap1 or !seap1 & !fc1)) & ritab & rbnab & red;
      csdm.sceitf7._visible = (zap1 or !zap1 & (seap1 or !seap1 & !fc1)) & ritac & rbnac & red;
      csdm.scleap1._visible = !zap1 & !seap1 & !fc1 & (ritab & rbnab or ritac & rbnac) & red;
      csdm.scleap2._visible = !fc1 & eit1 & cleap1;
      csdm.scleap3._visible = cleap1 & aleap1;
      csdm.scleap4._visible = cleap1 & !aleap1;
      csdm.scleap5._visible = cleap1 & !aleap1 & mn1h;
      csdm.scseap1._visible = !eit1;
      csdm.scseap2._visible = seap1 & !kit1;
      csdm.scseap3._visible = cleap1 & aleap1 & mn1b;
   }
}
ca = cag3 and ca11 or !cag3 and ca13;
cs = rv5 and (cag3 and rv11 or !cag3 and rv13);
indicc._visible = !kit1;
indics._visible = !kit1 or !cs;
indica._visible = kit1 and cs and !ca;
indicvl._visible = kit1 and cs and ca and cag3;
indirr1._visible = kit1 and cs and !cag3;
indirr2._visible = kit1 and cs and !cag3;
cs211._visible = !ca11;
cs111._visible = !ca11;
cvl11._visible = ca11;
cs213._visible = !ca13;
cs113._visible = !ca13;
cvl13._visible = ca13;
tkagg._visible = !kag3g;
tkagd._visible = !kag3d;
xxrbnac = xrbnac;
xrbnac = false;
xxrbnab = xrbnab;
xrbnab = false;
xxrbnabp = xrbnabp;
xrbnabp = false;
xxbnas = xbnas;
xbnas = false;
