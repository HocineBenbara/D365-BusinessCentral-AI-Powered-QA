export function selectorHint(id:string){
 if(id==='BC039')return 'frame.getByRole("menuitem", { name: "Rechercher Réceptions achat reportées", exact: true })';
 if(['BC011','BC012','BC013','BC014','BC015'].includes(id))return 'frame.getByRole("heading", { level: 2, name: localizedCaption })';
 if(id==='BC036')return 'grid.getByRole("row").filter({ has: frame.getByRole("gridcell") })';
 return 'frame.getByRole("grid").filter({ visible: true })';
}
