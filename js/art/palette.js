// Shared look. Read-only for builders: ask the lead for a change.
export const PAL={ink:'#33231a',white:'#ffffff',shadow:'#a9d6ea',cream:'#fbeeb8',
 yellow:'#f9d648',yellowD:'#dfae1f',gold:'#ecc94f',goldD:'#8f5f14',sky:'#3db5e6',skyD:'#1f86ba',red:'#e63a3f',redD:'#ad232d',
 green:'#8fd02e',greenD:'#5a9b17',orange:'#f39325',orangeD:'#c76a0d',pink:'#f58ac0',pinkD:'#cf5a96',mint:'#bfeee0',mintD:'#86cdbb',lilac:'#a99be6',lilacD:'#7a6bc2',grey:'#c9c5bb',greyD:'#928d82'};
// One paper per chapter (5 waves each, then repeats).
export const THEMES=[
 {k:'notebook',n:'Lined Notebook',paper:'#fdfcf6',line:'#bfe0ee',margin:'#f4a6ae',desk:'#f6d978',deskD:'#e5bf4d',shadow:'#a9d6ea',pen:'#2b4fc4',ink:'#33231a'},
 {k:'graph',n:'Graph Paper',paper:'#f4fbf3',line:'#bfe3c3',margin:'#8ccf9a',desk:'#8fd3ee',deskD:'#66b9dc',shadow:'#b5dcc0',pen:'#c3322f',ink:'#33231a'},
 {k:'kraft',n:'Brown Paper',paper:'#e6c79a',line:'#d3ad78',margin:'#b98a50',desk:'#9bcf7a',deskD:'#79b257',shadow:'#c59b62',pen:'#33231a',ink:'#33231a'},
 {k:'night',n:'Midnight Paper',paper:'#25305c',line:'#3a4880',margin:'#6a78b8',desk:'#f3a9c4',deskD:'#dd86a8',shadow:'#161d3d',pen:'#fff7c9',ink:'#1a1430'}];
export const themeOf=w=>THEMES[Math.floor((w-1)/5)%THEMES.length];
