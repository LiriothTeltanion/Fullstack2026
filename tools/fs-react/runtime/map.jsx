// Offline graticule for the coordinate exercise. No external map requests.
export const useJsApiLoader=()=>({isLoaded:true});
export const MarkerF=()=>null;
export function GoogleMap({mapContainerClassName,center:{lat,lng}}){
 return <div className={mapContainerClassName} style={{position:'relative',minHeight:260,background:'linear-gradient(#3781aa33 1px,transparent 1px),linear-gradient(90deg,#3781aa33 1px,transparent 1px),#0c2b43',backgroundSize:'10% 10%',color:'#eafcfa'}} aria-label="Local longitude and latitude grid">
 <div style={{padding:15}}>Latitude {lat}° · Longitude {lng}°</div><span style={{position:'absolute',left:(lng+180)/3.6+'%',top:(90-lat)/1.8+'%',fontSize:32,color:'#ffbc5f',transform:'translate(-50%,-50%)'}}>●</span></div>
}
