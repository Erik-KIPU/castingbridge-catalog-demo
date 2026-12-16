declare module 'world-atlas/countries-110m.json' {
  const topology: {
    type: 'Topology';
    objects: {
      countries: Record<string, unknown>;
      land: Record<string, unknown>;
    };
    arcs: number[][][];
  };
  export default topology;
}
