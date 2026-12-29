// Original product renders and transparent sprite sheets. Each tile is a
// complete isolated product. The same catalog art is reused across scenes.
const Art = (() => {
  const tiles = {};
  function sheet(file, columns, rows, names) {
    names.forEach((id,n) => {
      tiles[id] = [file,columns,rows,n%columns,Math.floor(n/columns)];
    });
  }
  sheet('burgers',3,2,['tower','double','smoke','crunch','rye','garden']);
  sheet('fries',3,2,['cone','loaded','garlic','sweet','wedges','fries']);
  sheet('sides',3,3,['bucket','wings','nuggets','cola','lime','dips','donuts','boat','slice']);
  sheet('layers',2,5,['layer0','layer10','layer1','layer3','layer2','layer5','layer6','layer7','layer8','layer9']);
  tiles.layer4=tiles.layer2;
  tiles.single=tiles.tower;

  // Draw once at the same scale for the header, menu, receipt and footer.
  const logoTop = `<g fill-rule="evenodd">
    <path d="M2 36Q2 27 10 24L27 18Q53 10 53 40Q53 54 43 60Q56 61 56 80Q56 104 28 104H10Q2 104 2 95ZM23 42V56Q33 56 33 46Q33 37 23 42ZM23 70V86Q35 86 35 77Q35 69 23 70Z"/>
    <path d="M58 20Q58 13 67 12L74 11Q81 10 81 17V73Q81 82 86 82Q91 82 91 73V15Q91 8 98 7L106 6Q114 5 114 13V73Q114 105 86 105Q58 105 58 75Z"/>
    <path d="M118 13Q118 4 126 4H134Q140 4 143 12L156 51L154 12Q154 3 162 4L169 5Q176 5 176 14V96Q176 104 168 104H159Q154 104 150 95L138 61L140 96Q140 104 132 104H126Q118 104 118 96Z"/>
    <path d="M180 15Q180 6 188 7L223 12Q231 13 231 21V30Q231 37 227 44L206 81L223 82Q231 82 231 90V96Q231 104 223 104H186Q178 104 178 95V88Q178 81 183 73L204 34L187 32Q180 31 180 24Z"/>
    <path d="M232 51Q232 9 262 18Q291 26 291 58V74Q291 105 261 105Q232 105 232 72ZM255 49V74Q255 84 261 84Q267 84 267 75V52Q267 41 261 40Q255 38 255 49Z"/>
  </g>`;
  function logo() {
    return `<svg class="mark" viewBox="-2 0 296 238" aria-hidden="true" fill="currentColor">
      <g class="bun" fill-rule="evenodd">
        <path d="M75 197C79 159 210 159 217 197Q218 202 211 202H81Q74 202 75 197ZM111 187a6 3 -30 1 0 .1 .1ZM151 178a6 3 15 1 0 .1 .1ZM189 188a6 3 32 1 0 .1 .1Z"/>
        <path d="M79 212Q91 206 102 212T124 212T146 212T168 212T190 212T213 212" stroke="currentColor" fill="none" stroke-width="10" stroke-linecap="round"/>
        <path d="M77 223H216Q215 236 192 236H101Q78 236 77 223Z"/>
      </g>
      <g class="brand-middle" fill-rule="evenodd">
        <path d="M2 110H29Q49 110 46 128Q45 136 39 138Q48 141 48 153Q48 174 28 174H2ZM20 124V135Q30 135 29 129Q29 124 20 124ZM20 147V159Q31 159 30 153Q30 147 20 147Z"/>
        <path d="M51 110H70V150Q70 157 75 157Q80 157 80 150V110H98V151Q98 175 75 175Q51 175 51 151Z"/>
        <path d="M102 110H127Q149 110 148 132Q148 145 139 148L150 169H129L121 149V169H102ZM121 125V139Q131 139 130 132Q131 125 121 125Z"/>
        <path d="M175 109Q197 109 198 133H180Q180 126 175 126Q170 126 170 135V146Q170 155 179 153V149H175V137H198V169H175Q151 169 151 146V134Q151 109 175 109Z"/>
        <path d="M201 110H240V126H219V133H237V148H219V155H240V172H201Z"/>
        <path d="M244 110H268Q290 110 290 133Q290 146 281 150L292 174H271L263 152V174H244ZM263 126V141Q273 141 272 133Q272 126 263 126Z"/>
      </g>
      <g class="brand-top">${logoTop}</g></svg>`;
  }

  function food(id) {
    if (['hot','white','burnt'].includes(id)) return '<span class="pizza-photo food '+id+'" aria-hidden="true"></span>';
    if (id==='solo'||id==='two') {
      const parts=id==='solo'?['rye','lime','wedges']:['cola','cola','tower','smoke','loaded'];
      return '<span class="food group '+id+'" aria-hidden="true">'+parts.map(food).join('')+'</span>';
    }
    if (!tiles[id]) {
      const src=id==='doubleMeal'?'hero':id;
      return '<img class="food '+id+'" src="assets/'+src+'.webp?bunzo" alt="" decoding="async" draggable="false" loading="'+(id==='doubleMeal'?'eager':'lazy')+'">';
    }
    const [file,cols,rows,x,y]=tiles[id];
    const bgSize = cols*100+'% '+rows*100+'%';
    const bgPos = x*100/(cols-1)+'% '+y*100/(rows-1)+'%';
    return '<span class="food sprite '+id+' '+file+'-sprite" aria-hidden="true"><span class="tile" style="background-size:'+bgSize+';background-position:'+bgPos+'"></span></span>';
  }
  return {food,logo,logoTop};
})();

