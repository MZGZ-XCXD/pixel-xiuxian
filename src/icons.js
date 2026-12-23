// 24 格小图标
const gold='#f4be62',cream='#fff1bd',ink='#35283a',teal='#72e1c0',rust='#a55331';
const glyphs={
 peak:[gold,'M14 4h6v2h2v5h-2v2h-6v-2h-2V6h2z',teal,'M0 19h2v-3h2v-4h2V9h2V5h2v4h2v3h2v3h2v-2h2v-2h2v4h2v3h2v2H0z',cream,'M4 14v-2h2V9h2V5h2v4h2v3h2v2h-3v-2H9v-2H8v3H6v1zM3 21h16v1H3z'],
 wood:['#8a422c','M2 14h3V9h3V6h8V4h4v2h2v10h-3v3h-4v2H4v-2H2z','#cd7536','M7 9l10-5h3v5L9 15zm3 7 10-6h3v5l-11 6z',gold,'M6 8h6v6H6zM2 14h6v6H2zM10 15h6v6h-6zM13 7l6-3v2l-6 3zm3 7 5-3v2l-5 3z',rust,'M8 10h2v2H8zM4 16h2v2H4zM12 17h2v2h-2z'],
 rock:['#58687e','M2 12h2V8h4V5h8v2h3v4h3v8h-3v1H4v-2H2z','#98adc5','M2 12h3V8h4V5h6v3h2v4h-4v2H9v4H2zm12 5v-3h3v-2h4v5z','#e0e4dd','M3 12h2V8h4V5h6v2h-4v2H8v3H6v2H3zM14 17v-3h3v-2h4v2h-3v3z'],
 jade:['#248e80','M11 1h2v3h3v3h3v3h2v7h-3v3h-3v2H9v-2H6v-3H3v-7h2V7h3V4h3z',teal,'M11 2h2v3h3v3h2v4h-3v5h-2v3h-3v-5H7v-3H5V9h3V6h3z','#cdfff0','M11 4h2v5h-2v3H9v3H7v-5h2V7h2zM17 1h2v2h2v2h-2v2h-2V5h-2V3h2z'],
 book:[rust,'M1 4h8v2h6V4h8v16h-9v2h-4v-2H1z',gold,'M2 3h7v1h2v14H9v-1H2zm20 0h-7v1h-2v14h2v-1h7z',cream,'M2 3h7v1h2v11H9v-1H2zm20 0h-7v1h-2v11h2v-1h7z','#bb804b','M4 6h5v1H4zm0 3h5v1H4zm11-3h5v1h-5zm0 3h5v1h-5z','#d83d29','M16 3h3v10l-2-2-1 2z'],
 cup:[rust,'M6 3h12v9h-2v3h-2v4h5v3H5v-3h5v-4H8v-3H6z',gold,'M5 2h14v3h4v6h-3v2h-4v2h-3v3h4v2H7v-2h4v-3H8v-2H4v-2H1V5h4z',ink,'M3 7h3v4H4V9H3zm18 0h-3v4h2V9h1z',cream,'M5 2h14v2H5zm3 3h2v5H8zM7 18h7v1H7z',rust,'M12 6l3 3-3 3-2-3z'],
 scroll:[gold,'M4 2h16v20H4zM2 3h20v2H2zm0 16h20v2H2z',rust,'M2 2h20v2H2zm0 16h20v2H2z',cream,'M6 5h12v13H6z','#81634c','M8 7h7v1H8zm0 3h8v1H8zm0 3h4v1H8z','#ca5036','M14 13h3v3h-3z'],
 gate:[gold,'M5 7h3v14H5zm11 0h3v14h-3zM1 6h22v3H1zm2 5h18v2H3zM9 3h6v2H9z',teal,'M1 4h3v2h3V4h10v2h3V4h3v3h-2v2H3V7H1z',cream,'M7 4h10v1H7zm-3 15h5v2H4zm11 0h5v2h-5z',rust,'M10 8h4v5h-4z'],
 sword:['currentColor','M19 1h4v5L10 18l-4-4zM2 12h4v2H2zm4 2h2v2H6zm2 2h2v2H8zm2 2h2v4h-2zM2 19h2v-2h3v3H5v2H2z',cream,'M20 3h2L9 16l-1-1z'],
 dice:[cream,'M4 3h16v2h2v14h-2v2H4v-2H2V5h2z',rust,'M6 6h3v3H6zm9 0h3v3h-3zm-5 5h4v3h-4zm-4 5h3v3H6zm9 0h3v3h-3z'],
 settings:[cream,'M9 2h6v3h3V4h2v2h1v3h2v6h-3v3h1v2h-4v-1h-2v3H9v-3H6v1H3v-3h1v-2H1V9h3V6H3V4h3v1h3z',ink,'M9 7h6v2h2v6h-2v2H9v-2H7V9h2z',gold,'M10 10h4v4h-4z'],
 sound:[cream,'M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2zM15 8h2v2h1v4h-1v2h-2zM19 5h2v3h2v8h-2v3h-2v-4h2V9h-2z'],
 mute:[cream,'M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2zM14 8h2v2h2v3h-2v2h-2v-2h2v-3h-2zm4 2h2V8h2v2h-2v3h2v2h-2v-2h-2z'],
 help:[cream,'M6 4h2V2h9v2h2v7h-2v2h-3v2h-4v-4h3V9h2V6h-5v2H6zm4 14h4v4h-4z'],
 plus:[cream,'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z'],
 close:[cream,'M4 6l2-2 6 6 6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6z']
};
function icon(k){
 const a=glyphs[k];let s='';
 for(let i=0;i<a.length;i+=2)s+='<path fill="'+a[i]+'" d="'+a[i+1]+'"/>';
 return '<svg aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges">'+s+'</svg>';
}