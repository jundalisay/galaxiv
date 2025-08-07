<script>
    import { onMount, onDestroy, afterUpdate } from 'svelte';
    import { browser } from '$app/environment';

    // We no longer statically import Phaser here.
    // Instead, we'll import it dynamically inside onMount.

    export let starSystems;
    export let onSystemSelect;
    export let selectedSystem;

    let game; // Variable to hold the Phaser game instance
    let gameContainer; // Reference to the DOM element where Phaser will render

    // The entire Phaser initialization and scene logic will now be handled inside onMount
    onMount(async () => {
        // This check is the first line of defense, but dynamic import is the key
        if (!browser) return;

        // Dynamically import Phaser. This ensures the code is only executed on the client.
        const Phaser = (await import('phaser')).default;

        // Define the Phaser scene class here, where the Phaser object is available.
        class StarmapScene extends Phaser.Scene {
            constructor() {
                super({ key: 'StarmapScene' });
                this.starObjects = new Map(); // Map to store Phaser game objects for stars
                this.parentComponent = null; // Reference to the Svelte component's props
                this.isDragging = false; // Flag to track if the map is being dragged
                this.lastPointerPosition = null; // Store the last pointer position for dragging
                this.clickedSystem = null; // Store a reference to the system that was clicked
            }

            // The init() method is called *before* create().
            // This is the correct place to receive data.
            init(data) {
                this.parentComponent = data.parentComponent;
            }

            create() {
                this.cameras.main.setBackgroundColor('#111827'); // bg-gray-900

                // The parentComponent object is now guaranteed to exist here.
                this.parentComponent.starSystems.forEach(system => {
                    const star = this.add.circle(system.x, system.y, 3, 0xE5E7EB); // White color
                    star.setInteractive();
                    star.setData('system', system); // Store the system data with the Phaser object

                    // Add pointerover (hover) effect
                    star.on('pointerover', () => {
                        if (this.parentComponent.selectedSystem?.id !== system.id) {
                            star.setFillStyle(0x60A5FA); // Blue on hover
                        }
                    });

                    // Add pointerout (unhover) effect
                    star.on('pointerout', () => {
                        // Reset color only if it's not the selected system
                        if (this.parentComponent.selectedSystem?.id !== system.id) {
                            star.setFillStyle(0xE5E7EB); // White
                        }
                    });

                    // On pointerdown, we just store the clicked system and stop propagation to prevent drag
                    star.on('pointerdown', (pointer) => {
                        this.clickedSystem = system;
                        pointer.stopPropagation();
                    });

                    this.starObjects.set(system.id, star); // Store the star object
                });

                // --- New and improved drag and zoom logic ---
                this.input.on('pointerdown', (pointer) => {
                    // Start dragging only if the pointer is not over a game object (i.e., on the background)
                    if (this.input.hitTest(pointer, this.children.list).length === 0) {
                        this.isDragging = true;
                        this.lastPointerPosition = { x: pointer.x, y: pointer.y };
                    }
                });

                this.input.on('pointermove', (pointer) => {
                    if (this.isDragging) {
                        const dx = pointer.x - this.lastPointerPosition.x;
                        const dy = pointer.y - this.lastPointerPosition.y;

                        this.cameras.main.scrollX -= dx / this.cameras.main.zoom;
                        this.cameras.main.scrollY -= dy / this.cameras.main.zoom;

                        this.lastPointerPosition = { x: pointer.x, y: pointer.y };
                    }
                });

                // On pointerup, we either select a star or reset the drag flag
                this.input.on('pointerup', (pointer) => {
                    if (this.clickedSystem && !this.isDragging) {
                        // A star was clicked, and no dragging occurred, so select the system
                        this.parentComponent.onSystemSelect(this.clickedSystem);
                    }
                    this.isDragging = false;
                    this.clickedSystem = null;
                });

                // Listen for mouse wheel events for zooming
                this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
                    const zoomFactor = 0.001; // Controls the speed of zooming
                    const newZoom = this.cameras.main.zoom - deltaY * zoomFactor;

                    // Clamp the zoom level to prevent zooming too far in or out
                    this.cameras.main.setZoom(
                        Phaser.Math.Clamp(newZoom, 0.5, 2.0)
                    );
                });
                // --- End of new code ---

                // Initial update of selection visual
                this.updateSelectionVisual();

                // Handle window resize for Phaser canvas
                this.scale.on('resize', this.resize, this);
            }

            // Method to update the visual state of stars based on selection
            updateSelectionVisual() {
                this.starObjects.forEach((starObj) => {
                    const system = starObj.getData('system');
                    if (this.parentComponent.selectedSystem && system.id === this.parentComponent.selectedSystem.id) {
                        starObj.setFillStyle(0x3B82F6); // Blue for selected
                        starObj.setStrokeStyle(2, 0x3B82F6, 1); // Blue stroke
                        // Ensure only one tween is active for the selected star
                        if (!starObj.tween) {
                            starObj.tween = this.tweens.add({
                                targets: starObj,
                                radius: { from: 3, to: 8 },
                                alpha: { from: 1, to: 0.5 },
                                duration: 500,
                                ease: 'Sine.easeInOut',
                                yoyo: true,
                                repeat: -1
                            });
                        }
                    } else {
                        starObj.setFillStyle(0xE5E7EB); // White for unselected
                        starObj.setStrokeStyle(0); // Remove stroke
                        if (starObj.tween) {
                            starObj.tween.stop(); // Stop the tween
                            starObj.tween = null;
                        }
                        starObj.setRadius(3); // Reset radius
                        starObj.setAlpha(1); // Reset alpha
                    }
                });
            }

            // Resize handler for Phaser canvas
            resize(gameSize, baseSize, displaySize, resolution) {
                const width = gameSize.width;
                const height = gameSize.height;
                this.cameras.main.setViewport(0, 0, width, height);
            }
        }

        const config = {
            type: Phaser.AUTO,
            parent: gameContainer, // Use the ref to the div
            width: gameContainer.clientWidth,
            height: gameContainer.clientHeight,
            scene: StarmapScene,
            backgroundColor: '#111827', // Matches bg-gray-900
            scale: {
                mode: Phaser.Scale.RESIZE, // Automatically resize canvas to fit parent
                autoCenter: Phaser.Scale.CENTER_BOTH,
            },
        };

        game = new Phaser.Game(config);

        // Pass the Svelte component's context to the scene's init() method.
        // This ensures the data is available before the scene's create() method is called.
        game.scene.start('StarmapScene', { parentComponent: { starSystems, onSystemSelect, selectedSystem } });
    });

    // Update Phaser scene when selectedSystem prop changes
    afterUpdate(() => {
        if (browser && game) {
            const scene = game.scene.getScene('StarmapScene');
            if (scene) {
                // Update the entire parentComponent object to ensure all props are fresh.
                // This is a more robust way to sync Svelte's reactive data with Phaser.
                Object.assign(scene.parentComponent, { starSystems, onSystemSelect, selectedSystem });
                scene.updateSelectionVisual();
            }
        }
    });

    // Clean up Phaser game instance when the Svelte component is destroyed
    onDestroy(() => {
        if (game) {
            game.destroy(true);
            game = null;
        }
    });
</script>

{#if browser}
    <div bind:this={gameContainer} class="relative w-full h-full flex items-center justify-center rounded-md overflow-hidden bg-gray-900 border border-gray-700">
        <!-- Phaser will inject its canvas into this div -->
    </div>
{:else}
    <!-- Optional placeholder for server-side rendering -->
    <div class="relative w-full h-full flex items-center justify-center rounded-md overflow-hidden bg-gray-900 border border-gray-700 text-gray-400">
        Loading starmap...
    </div>
{/if}

<style>
    /* Ensure the Phaser canvas fills its container */
    div :global(canvas) {
        width: 100% !important;
        height: 100% !important;
    }
</style>
