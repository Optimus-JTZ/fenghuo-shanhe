// Project the large-scale patches in the same metre frame as the fine
// scan. Two differently scaled readings of the original lime coat remove
// identical damp spots along neighbouring panels, including at their seams.
export function wash21(material){
  const previous=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-lime21'
  material.onBeforeCompile=function(s,r){
    previous.call(this,s,r)
    s.vertexShader='varying vec3 coat21;\n'+s.vertexShader.replace('vMapUv=wallUV;',`
      coat21=wp.xyz;
      vMapUv=wallUV;`)
    s.fragmentShader='varying vec3 coat21;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec3 wm21=coat21;
        vec2 p21=vMapUv;
        float drift21=sin(dot(wm21,vec3(.671,2.739,-.629)));
        float tide21=cos(dot(wm21,vec3(1.483,-.664,1.711))+.29*drift21);
        float band21=sin(dot(wm21,vec3(.986,4.09,.715))+.32*tide21);
        // Keep the vertical seams of the original lath projections straight.
        vec2 rag21=vec2(.008*sin(p21.x*4.12),.006*cos(p21.y*4.5));
        vec2 u21=p21+rag21;
        vec2 v21=p21*vec2(-.843,1.491)+vec2(.34,.715)-rag21;
        vec4 base21=texture2D(map,u21),coatB21=texture2D(map,v21);
        float m21=smoothstep(-.46,.498,.536*tide21+.261*band21+.176*drift21+.17*(base21.g-coatB21.g));
        vec4 pigment21=mix(base21,coatB21,m21);
        vec3 wash21=mix(vec3(.894,.922,.893),vec3(1.123,1.044,1.006),.5+.41*drift21);
        pigment21.rgb*=wash21*(.936+.086*tide21+.047*band21);
        diffuseColor*=pigment21;
      #endif
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=roughness;
      #ifdef USE_ROUGHNESSMAP
        roughnessFactor=max(.742,roughnessFactor*mix(texture2D(roughnessMap,u21).g,texture2D(roughnessMap,v21).g,m21));
      #endif
    `).replace('#include <normal_fragment_maps>',`
      #ifdef USE_NORMALMAP_TANGENTSPACE
        vec3 nOne21=texture2D(normalMap,u21).xyz*2.-1.;
        vec3 nTwo21=texture2D(normalMap,v21).xyz*2.-1.;
        vec3 n21=mix(nOne21,nTwo21*vec3(-1.,1.,1.),m21);
        n21.xy*=normalScale*.74;
        normal=normalize(tbn*n21);
      #endif
    `)
  }
}
