/* =====================================================================================
   THE TIMES OF DAY. City Limits opens on its own night: a clear desert night under a full moon. The moon
   is the "sun" of Shiftlight's lighting (its cascades cast the moon shadows), cool and much brighter than
   Shiftlight's own clear night, so the desert and the salt read in silver-blue away from the street
   lights; the town's sodium and LED lamps, the neon and your headlights do the rest.
   High noon and golden hour (Dec 2026) are the two Salt & Sand and Mud Lab have beside their night: the sun,
   the sky, the air's light and the haze are theirs (TOD in that engine, in this renderer's own units; the sun
   swung round to this world's west), the bloom and the grade Shiftlight 3's own for its noon and its golden
   hour, the exposure aimed a little higher than either (the desert floor is dark earth: at Shiftlight's own aim it
   sat in shadow under a bright sky). At golden hour the town is just coming on: a third of the night's glow in the windows and
   the neon, a little over half its lamps, your headlights on. At noon everything is off.
   ===================================================================================== */
const N=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};
export const FULL_MOON={name:'Full Moon',night:1,
  sunDir:N([-.42,.7,-.3]),sunCol:[.46,.55,.76],sunSize:.026,
  ambUp:[.04,.052,.088],ambDn:[.012,.012,.015],
  skyZen:[.0016,.0032,.0095],skyHor:[.008,.0115,.023],skyGlow:[.022,.015,.01],cloud:.06,stars:1,
  fogCol:[.009,.012,.021],fogDen:.0017,fogFall:.018,fogAmb:[.005,.006,.01],
  wet:0,rain:0,puddles:0,lightsOn:1,lit:.5,key:.11,expoRange:[.8,12],bloom:.07,grade:[1.05,1.04],moon:1};
export const GOLDEN_HOUR={name:'Golden Hour',night:.3,
  sunDir:N([-.82,.13,-.3]),sunCol:[5.6,3.15,1.5],sunSize:.016,
  ambUp:[.2,.23,.34],ambDn:[.13,.095,.065],
  skyZen:[.11,.24,.62],skyHor:[.8,.66,.58],skyGlow:[.08,.04,.03],cloud:.3,stars:0,
  fogCol:[.46,.39,.34],fogDen:.0008,fogFall:.025,fogAmb:[.1,.085,.075],
  wet:0,rain:0,puddles:0,lightsOn:.55,lit:.25,key:.2,expoRange:[.05,8],bloom:.05,grade:[1.1,1.06],beams:1};
export const HIGH_NOON={name:'High Noon',night:0,
  sunDir:N([-.52,.5,-.4]),sunCol:[6.2,5.8,5.2],sunSize:.0095,
  ambUp:[.58,.64,.76],ambDn:[.3,.22,.14],
  skyZen:[.18,.36,.95],skyHor:[.75,.88,1.1],skyGlow:[0,0,0],cloud:.25,stars:0,
  fogCol:[.6,.7,.88],fogDen:.0011,fogFall:.02,fogAmb:[.44,.5,.58],
  wet:0,rain:0,puddles:0,lightsOn:0,lit:.04,key:.22,expoRange:[.02,3],bloom:.035,grade:[1.04,1.03],beams:0};
FULL_MOON.beams=1;
/* the three, in the order T steps through them and the menu lists them */
export const TODS={day:HIGH_NOON,golden:GOLDEN_HOUR,night:FULL_MOON},TOD_IDS=['day','golden','night'];
