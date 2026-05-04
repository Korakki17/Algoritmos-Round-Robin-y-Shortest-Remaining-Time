(function() {
  const colaDiv = document.getElementById("cola");
  const cpuDiv = document.getElementById("cpu");
  const terminadosDiv = document.getElementById("terminados");
  const ganttDiv = document.getElementById("gantt");

  
  const colores = {};
  function colorProceso(nombre) {
    if (!colores[nombre]) {
      const hue = Math.floor(Math.random() * 360);
      colores[nombre] = `hsl(${hue}, 80%, 60%)`;
    }
    return colores[nombre];
  }

  
  window.actualizarVisual = function(cola, ejecutando, terminados) {
    
    colaDiv.innerHTML = "";
    cola.forEach(p => {
      const div = document.createElement("div");
      div.classList.add("proceso");
      div.style.background = colorProceso(p.nombre);
      div.textContent = p.nombre;
      colaDiv.appendChild(div);
    });

    //  CPU
    cpuDiv.innerHTML = "";
    if (ejecutando) {
      const div = document.createElement("div");
      div.classList.add("proceso", "ejecutando");
      div.style.background = colorProceso(ejecutando.nombre);
      div.textContent = ejecutando.nombre;
      cpuDiv.appendChild(div);

      
      const bloque = document.createElement("div");
      bloque.classList.add("gantt-block");
      bloque.style.background = colorProceso(ejecutando.nombre);
      bloque.textContent = ejecutando.nombre;
      ganttDiv.appendChild(bloque);
      ganttDiv.scrollLeft = ganttDiv.scrollWidth; // desplazamos al final
    }

     
    terminadosDiv.innerHTML = "";
    terminados.forEach(p => {
      const div = document.createElement("div");
      div.classList.add("proceso", "terminado");
      div.style.background = colorProceso(p.nombre);
      div.textContent = p.nombre;
      terminadosDiv.appendChild(div);
    });
  };

  const btnIniciar = document.getElementById("btnIniciar");
  const btnDetener = document.getElementById("btnDetener");
  const selector = document.getElementById("algoritmo");

  let algoritmoActual = null;

  btnIniciar.addEventListener("click", () => {
    const valor = selector.value;

    // detener si había uno corriendo
    if (algoritmoActual) {
      algoritmoActual.stop();
    }

    if (valor === "RR") {
      algoritmoActual = window.RR;
    } else {
      algoritmoActual = window.SRTF;
    }

    algoritmoActual.start();
  });

  btnDetener.addEventListener("click", () => {
    if (algoritmoActual) {
      algoritmoActual.stop();
    }
  });



})();

