(function() {
    'use strict';

    // VARIABLES 

    var colaListos = [];      
    var procesosTerminados = []; 

    var tiempoActual = 0;       
    var tiempoLlegadaContador = 0; 

    var procesoEjecutandose = null; 
    var tiempoEnQuantum = 0;        

    // Constantes de la simulacion
    const QUANTUM = 3;        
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
        console.log(`[T=${tiempoActual}] Nuevo proceso creado: ${proceso.nombre} (Ráfaga: ${proceso.rafagaInicial}). En cola.`);
    }

    
    function roundRobinScheduler() {
        
        tiempoActual++;
        
        console.log(`\n--- T = ${tiempoActual} ---`);
        
        // Si el Quantum ha terminado
        if (!procesoEjecutandose || tiempoEnQuantum >= QUANTUM) {
            
            
            if (procesoEjecutandose && procesoEjecutandose.rafagaRestante > 0) {
                
                colaListos.push(procesoEjecutandose);
                console.log(`Quantum expirado. ${procesoEjecutandose.nombre} devuelto al final de la cola.`);
            }

            procesoEjecutandose = null; 
            tiempoEnQuantum = 0;        

            
            if (colaListos.length > 0) {
                procesoEjecutandose = colaListos.shift(); // FIFO
                
                
                if (procesoEjecutandose.comienzo === -1) {
                    procesoEjecutandose.comienzo = tiempoActual;
                }
                console.log(`CPU: Asigna ${procesoEjecutandose.nombre} (Restante: ${procesoEjecutandose.rafagaRestante}).`);
            }
        }

        // Ejecucion
        if (procesoEjecutandose) {
            procesoEjecutandose.rafagaRestante--; 
            tiempoEnQuantum++;                    
            
            console.log(`Ejecutando ${procesoEjecutandose.nombre}. Quantum usado: ${tiempoEnQuantum}/${QUANTUM}. Restante: ${procesoEjecutandose.rafagaRestante}`);
            
            // terminacion
            if (procesoEjecutandose.rafagaRestante <= 0) {
                console.log(` ${procesoEjecutandose.nombre} TERMINADO.`);
                
                // registramos metricas
                procesoEjecutandose.finalizacion = tiempoActual;
                procesoEjecutandose.retorno = procesoEjecutandose.finalizacion - procesoEjecutandose.llegada;
                procesoEjecutandose.espera = procesoEjecutandose.retorno - procesoEjecutandose.rafagaInicial;

                procesosTerminados.push(procesoEjecutandose);
                procesoEjecutandose = null; 
                tiempoEnQuantum = 0;        
            }
        } else {
            console.log("CPU: IDLE (Inactiva).");
        }
        
        window.actualizarVisual(colaListos, procesoEjecutandose, procesosTerminados);
    }
    
    
    // FUNCIONES DE SIMULACION Y MAIN
    

    function startSimulation() {
        if (!isPaused) return;

        isPaused = false;
        
        
        timerGeneradorProcesos = setInterval(() => {
            const rafaga = Math.floor(Math.random() * 8) + 2; // rfaga entre 2 y 9
            const nombre = `P${tiempoLlegadaContador}`;
            generarNuevoProceso(nombre, rafaga);
        }, 5 * SIMULATION_SPEED); // uno cada 5 ticks

       
        timerSimulacion = setInterval(roundRobinScheduler, SIMULATION_SPEED);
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

        
        window.RR = {
            start: startSimulation,
            stop: stopSimulation
        };
        window.generarProceso = generarNuevoProceso; 
        
        console.log(`--- Round Robin (RR) Inicializado ---`);
        console.log(`Quantum: ${QUANTUM}. Escriba window.RR.start() para iniciar.`);
        console.log(`Ejecute window.RR.stop() para detener y ver resultados.`);
    }

    initialize();

})();