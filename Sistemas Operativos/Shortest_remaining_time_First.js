(function() {
    'use strict';

    
    // VARIABLES 
    

    var colaListos = [];      
    var procesosTerminados = []; 

    var tiempoActual = 0;       
    var tiempoLlegadaContador = 0; 

    var procesoEjecutandose = null; 

    // Constantes 
    const SIMULATION_SPEED = 1000; 
    let isPaused = true;
    let timerSimulacion;
    let timerGeneradorProcesos;

    
    // CLASE PROCESO
    

    function Proceso(nombre, rafaga) {
        this.nombre = nombre;
        this.llegada = tiempoLlegadaContador++; 
        this.rafagaInicial = rafaga;             
        this.rafagaRestante = rafaga;          
        this.comienzo = -1;                      
        this.finalizacion = -1;
        this.retorno = 0;
        this.espera = 0;
    }

    
    // FUNCIONES DE UTILIDAD
    

    function generarNuevoProceso(nombre, rafaga) {
        const proceso = new Proceso(nombre, rafaga);
        colaListos.push(proceso);
        console.log(`[T=${tiempoActual}] Nuevo proceso creado: ${proceso.nombre} (Ráfaga: ${proceso.rafagaInicial}).`);
    }

    
    function ordenarColaSRTF() {
        
        const procesosLlegados = colaListos.filter(p => p.llegada <= tiempoActual);
        const procesosNoLlegados = colaListos.filter(p => p.llegada > tiempoActual);
        
        // Ordenamos a los llegado por el menor tiempo restante
        procesosLlegados.sort((a, b) => a.rafagaRestante - b.rafagaRestante);
        
        // rehacemos la cola, primero ordenados y luego los llegados
        colaListos = procesosLlegados.concat(procesosNoLlegados);
    }
    
    
   
    function srtfScheduler() {
        
        tiempoActual++;
        
        console.log(`\n--- T = ${tiempoActual} ---`);
        
        
        ordenarColaSRTF();
        
        
        const candidato = colaListos[0]; 

        
        if (procesoEjecutandose && candidato && candidato !== procesoEjecutandose) {
            
            // interrumpimos si el proceso en ejecución no es más corto
            if (procesoEjecutandose.rafagaRestante > candidato.rafagaRestante) {
                
                console.log(`PREEMPTION: ${candidato.nombre} (${candidato.rafagaRestante}) es más corto que ${procesoEjecutandose.nombre} (${procesoEjecutandose.rafagaRestante}).`);
                
            
                procesoEjecutandose = null; // importante para que se asigne el as corto
            }
        }
        
        
        if (!procesoEjecutandose && candidato) {
            procesoEjecutandose = colaListos.shift(); 
            
            
            if (procesoEjecutandose.comienzo === -1) {
                procesoEjecutandose.comienzo = tiempoActual;
            }
            console.log(`CPU: Asigna ${procesoEjecutandose.nombre} (Restante: ${procesoEjecutandose.rafagaRestante}).`);
        }
        
        // Ejecucion
        if (procesoEjecutandose) {
            procesoEjecutandose.rafagaRestante--; 
            
            console.log(`Ejecutando ${procesoEjecutandose.nombre}. Restante: ${procesoEjecutandose.rafagaRestante}`);
            
            
            if (procesoEjecutandose.rafagaRestante <= 0) {
                console.log(` ${procesoEjecutandose.nombre} TERMINADO.`);
                
                // anotamos metricas
                procesoEjecutandose.finalizacion = tiempoActual;
                procesoEjecutandose.retorno = procesoEjecutandose.finalizacion - procesoEjecutandose.llegada;
                procesoEjecutandose.espera = procesoEjecutandose.retorno - procesoEjecutandose.rafagaInicial;

                procesosTerminados.push(procesoEjecutandose);
                procesoEjecutandose = null; 
            }
        } else {
            console.log("CPU: IDLE (Inactiva).");
        }
        
        window.actualizarVisual(colaListos, procesoEjecutandose, procesosTerminados);

        
        
    }
    
    
    
    function startSimulation() {
        if (!isPaused) return;

        isPaused = false;
        
        
        timerGeneradorProcesos = setInterval(() => {
            const rafaga = Math.floor(Math.random() * 8) + 2; // cualquiera entre 2 y 9
            const nombre = `P${tiempoLlegadaContador}`;
            generarNuevoProceso(nombre, rafaga);
        }, 5 * SIMULATION_SPEED); 

        
        timerSimulacion = setInterval(srtfScheduler, SIMULATION_SPEED);
        console.log("Simulación iniciada...");
    }

    function stopSimulation() {
        if (isPaused) return;
        
        isPaused = true;
        clearInterval(timerGeneradorProcesos);
        clearInterval(timerSimulacion);
        
        console.log("\n--- SIMULACIÓN DETENIDA ---");
        displayResults();
    }
    
    function displayResults() {
        if (procesosTerminados.length === 0) {
            console.log("No hay procesos terminados para mostrar métricas.");
            return;
        }

        let totalEspera = 0;
        let totalRetorno = 0;

        console.log("\n| Proceso | Ráfaga | Llegada | Comienzo | Fin | Retorno | Espera |");
        console.log("|---------|--------|---------|----------|-----|---------|--------|");
        
        procesosTerminados.forEach(p => {
            totalEspera += p.espera;
            totalRetorno += p.retorno;
            console.log(`| ${p.nombre} | ${p.rafagaInicial} | ${p.llegada} | ${p.comienzo} | ${p.finalizacion} | ${p.retorno} | ${p.espera} |`);
        });

        const numProcesos = procesosTerminados.length;
        const esperaPromedio = (totalEspera / numProcesos).toFixed(2);
        const retornoPromedio = (totalRetorno / numProcesos).toFixed(2);

        console.log(`\n**Tiempo de Espera Promedio: ${esperaPromedio}**`);
        console.log(`**Tiempo de Retorno Promedio: ${retornoPromedio}**`);
    }

    function initialize() {
        
        generarNuevoProceso("P0", 5);
        generarNuevoProceso("P1", 2);
        generarNuevoProceso("P2", 7);

        
        window.SRTF = {
            start: startSimulation,
            stop: stopSimulation
        };
        window.generarProceso = generarNuevoProceso;
        
        console.log(`--- SRTF (PSPN) Inicializado ---`);
        console.log(`Escriba window.SRTF.start() para iniciar.`);
        console.log(`Ejecute window.SRTF.stop() para detener y ver resultados.`);
    }

    initialize();

})();
