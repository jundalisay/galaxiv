<script>
    import { onMount } from 'svelte';
    import Starmap from '$lib/Starmap.svelte'; // Import your Phaser Svelte component

    // Reactive state variables for the application
    let starSystems = [];
    let selectedSystem = null;
    let showSelectMessage = true;

    // Function to generate initial star systems
    function generateStarSystems() {
        const systems = [];
        const numSystems = 50;
        const mapWidth = 800; // Reference width for star distribution
        const mapHeight = 600; // Reference height for star distribution

        for (let i = 0; i < numSystems; i++) {
            const x = Math.random() * mapWidth;
            const y = Math.random() * mapHeight;

            systems.push({
                id: `sys_${i}`,
                name: `Star System ${i + 1}`,
                x: x,
                y: y,
                population: Math.floor(Math.random() * 10000000000) + 100000,
                resources: {
                    minerals: Math.floor(Math.random() * 10000) + 100,
                    energy: Math.floor(Math.random() * 10000) + 100,
                    food: Math.floor(Math.random() * 10000) + 100,
                },
                planets: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, pIdx) => ({
                    name: `Planet ${pIdx + 1}`,
                    type: ['Terran', 'Barren', 'Gas Giant', 'Ice World', 'Ocean World'][Math.floor(Math.random() * 5)],
                })),
            });
        }
        starSystems = systems; // Update the reactive variable
    }
    
    // Call the function immediately so data is available before the Starmap component mounts
    generateStarSystems();

    // Callback function passed to the Starmap component to update selected system
    function onSystemSelect(system) {
        selectedSystem = system; // Update the reactive variable
        showSelectMessage = false; // Hide the initial message
    }
</script>

<!-- Apply global CSS -->
<link rel="stylesheet" href="/app.css">

<div class="flex flex-col h-screen bg-gray-900 text-gray-100 font-inter antialiased">
    <!-- Header for the game -->
    <header class="bg-gray-800 p-4 shadow-lg text-center rounded-b-lg">
        <h1 class="text-4xl font-bold text-blue-400">GALAXIV</h1>
        <p class="text-lg text-gray-300">Space Colonization Game</p>
    </header>

    <!-- Main content area: Starmap and System Details -->
    <main class="flex flex-1 overflow-hidden p-4">
        <!-- Left pane: Starmap -->
        <div class="flex-1 bg-gray-800 rounded-lg shadow-xl p-4 mr-4 flex flex-col items-center justify-center relative overflow-hidden">
            <h2 class="text-2xl font-semibold text-blue-300 mb-4">Milky Way Starmap</h2>
            <!-- Starmap component, passing data as props -->
            <Starmap {starSystems} {onSystemSelect} {selectedSystem} />
            <div class="absolute bottom-4 left-4 text-gray-400 text-sm">
                Click on a star system to view its details.
            </div>
        </div>

        <!-- Right pane: System Details -->
        <div class="w-1/3 bg-gray-800 rounded-lg shadow-xl p-6 flex flex-col">
            <h2 class="text-2xl font-semibold text-blue-300 mb-6 border-b border-gray-700 pb-2">
                System Details
            </h2>
            <!-- Conditional rendering for the "Select a System" message -->
            {#if showSelectMessage}
                <div class="flex flex-col items-center justify-center flex-1 text-gray-400 text-xl text-center">
                    <svg class="w-16 h-16 mb-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001 1h2a1 1 0 001-1m-6 0v-4a1 1 0 011-1h2a1 1 0 011 1v4m-6 0h6"></path>
                    </svg>
                    <p>Select a star system from the map</p>
                    <p>to see its statistics here.</p>
                </div>
            {:else if selectedSystem}
                <!-- Display system details if a system is selected -->
                <div class="flex flex-col flex-1 overflow-y-auto custom-scrollbar">
                    <h3 class="text-3xl font-bold text-blue-400 mb-4">{selectedSystem.name}</h3>

                    <!-- Population Section -->
                    <div class="bg-gray-700 rounded-lg p-4 mb-4 shadow-md">
                        <h4 class="text-xl font-semibold text-gray-200 mb-2 flex items-center">
                            <svg class="w-5 h-5 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path></svg>
                            Population
                        </h4>
                        <p class="text-gray-300 text-lg">{selectedSystem.population.toLocaleString()}</p>
                    </div>

                    <!-- Resources Section -->
                    <div class="bg-gray-700 rounded-lg p-4 mb-4 shadow-md">
                        <h4 class="text-xl font-semibold text-gray-200 mb-2 flex items-center">
                            <svg class="w-5 h-5 mr-2 text-yellow-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM3 8a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM5 12a2 2 0 100 4h10a2 2 0 100-4H5z"></path></svg>
                            Resources
                        </h4>
                        <ul class="list-disc list-inside text-gray-300">
                            <li class="flex items-center mb-1">
                                <span class="inline-block w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                                Minerals: <span class="font-medium ml-1">{selectedSystem.resources.minerals.toLocaleString()}</span>
                            </li>
                            <li class="flex items-center mb-1">
                                <span class="inline-block w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                                Energy: <span class="font-medium ml-1">{selectedSystem.resources.energy.toLocaleString()}</span>
                            </li>
                            <li class="flex items-center">
                                <span class="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                                Food: <span class="font-medium ml-1">{selectedSystem.resources.food.toLocaleString()}</span>
                            </li>
                        </ul>
                    </div>

                    <!-- Planets Section -->
                    <div class="bg-gray-700 rounded-lg p-4 shadow-md flex-1">
                        <h4 class="text-xl font-semibold text-gray-200 mb-2 flex items-center">
                            <svg class="w-5 h-5 mr-2 text-purple-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9H5a1 1 0 000 2h2v2a1 1 0 002 0v-2h2a1 1 0 000-2h-2V7a1 1 0 00-2 0v2z"></path></svg>
                            Planets ({selectedSystem.planets.length})
                        </h4>
                        {#if selectedSystem.planets.length > 0}
                            <ul class="list-disc list-inside text-gray-300">
                                {#each selectedSystem.planets as planet (planet.name)}
                                    <li class="flex items-center mb-1">
                                        <span class="inline-block w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                                        {planet.name} (<span class="text-sm italic text-gray-400">{planet.type}</span>)
                                    </li>
                                {/each}
                            </ul>
                        {:else}
                            <p class="text-gray-400 italic">No planets discovered yet.</p>
                        {/if}
                    </div>
                </div>
            {/if}
        </div>
    </main>
</div>
