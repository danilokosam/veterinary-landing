/** Ejecuta una lista de trabajos; devuelve una función para cancelar los pendientes. */
export type Scheduler = (jobs: (() => void)[], onDone?: () => void) => () => void;

/** Todo en la tarea actual (tests y entornos sin presión de CPU). */
export const runNow: Scheduler = (jobs, onDone) => {
  for (const job of jobs) job();
  onDone?.();
  return () => {};
};

/**
 * Un trabajo por tarea (setTimeout 0 entre ellos): el hilo principal queda libre entre
 * secciones, así ninguna tarea supera los 50 ms (TBT) y el usuario puede interactuar (INP).
 */
export const runInChunks: Scheduler = (jobs, onDone) => {
  let index = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const next = () => {
    const job = jobs[index++];
    if (!job) {
      onDone?.();
      return;
    }
    job();
    timer = setTimeout(next, 0);
  };
  timer = setTimeout(next, 0);
  return () => clearTimeout(timer);
};
