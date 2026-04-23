class Particle {
    constructor(canvas, x, y) {
        this.canvas = canvas;
        this.x = x;
        this.y = y;
        this.size = Math.random() * 3;
        this.speedX = Math.random() * 3 - 1.5;
        this.speedY = Math.random() * 3 - 1.5;
        this.color = Math.random() > 0.5 ? 
            `rgba(0, 255, 255, ${Math.random() * 0.7})` : 
            `rgba(0, 255, 180, ${Math.random() * 0.7})`;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.x > this.canvas.width || this.x < 0) this.speedX *= -1;
        if (this.y > this.canvas.height || this.y < 0) this.speedY *= -1;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class CyberBackground {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        document.body.insertBefore(this.canvas, document.body.firstChild);
        
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.zIndex = '-1';
        
        this.resize();
        this.particles = [];
        this.orbitRings = 8;  // Increased number of rings
        this.orbitAngles = Array(8).fill(0);
        this.spacecraftPositions = [];
        this.init();
    }

    init() {
        // Create particles
        for (let i = 0; i < 150; i++) {
            this.particles.push(new Particle(
                this.canvas,
                Math.random() * this.canvas.width,
                Math.random() * this.canvas.height
            ));
        }

        // Initialize spacecraft positions
        for (let i = 0; i < 8; i++) {
            this.spacecraftPositions.push({
                angle: (Math.PI * 2 * i) / 8,
                orbit: Math.floor(Math.random() * this.orbitRings),
                speed: 0.001 + Math.random() * 0.002
            });
        }
    }

    drawSpacecraft(x, y, angle) {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(angle);
        
        // Draw spacecraft body
        this.ctx.fillStyle = 'rgba(200, 255, 255, 0.8)';
        this.ctx.beginPath();
        this.ctx.moveTo(-15, -5);
        this.ctx.lineTo(15, 0);
        this.ctx.lineTo(-15, 5);
        this.ctx.closePath();
        this.ctx.fill();

        // Engine glow
        const engineGlow = this.ctx.createRadialGradient(-12, 0, 0, -12, 0, 10);
        engineGlow.addColorStop(0, 'rgba(0, 255, 200, 0.8)');
        engineGlow.addColorStop(1, 'rgba(0, 255, 200, 0)');
        this.ctx.fillStyle = engineGlow;
        this.ctx.beginPath();
        this.ctx.arc(-12, 0, 10, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.restore();
    }

    drawOrbitRings() {
        for (let i = 0; i < this.orbitRings; i++) {
            const radius = (i + 1) * 80;
            
            // Draw orbit path
            this.ctx.beginPath();
            this.ctx.strokeStyle = `rgba(0, 255, 255, ${0.1 + i * 0.05})`;
            this.ctx.lineWidth = 2;
            this.ctx.save();
            this.ctx.translate(this.centerX, this.centerY);
            this.ctx.rotate(this.orbitAngles[i]);
            this.ctx.scale(1, 0.4);
            this.ctx.arc(0, 0, radius, 0, Math.PI * 2);
            this.ctx.restore();
            this.ctx.stroke();

            // Update rotation
            this.orbitAngles[i] += 0.001 * (this.orbitRings - i);
        }

        // Draw spacecraft on orbits
        this.spacecraftPositions.forEach(craft => {
            const radius = (craft.orbit + 1) * 80;
            craft.angle += craft.speed;
            
            const x = this.centerX + Math.cos(craft.angle) * radius;
            const y = this.centerY + Math.sin(craft.angle) * radius * 0.4;
            this.drawSpacecraft(x, y, craft.angle + Math.PI/2);
        });
    }

    drawCentralSphere() {
        // Main sphere glow
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, 200
        );
        gradient.addColorStop(0, 'rgba(0, 255, 255, 0.8)');
        gradient.addColorStop(0.4, 'rgba(0, 255, 255, 0.2)');
        gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 200, 0, Math.PI * 2);
        this.ctx.fill();

        // Grid pattern
        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
        this.ctx.lineWidth = 1;
        
        // Horizontal lines
        for (let i = -10; i <= 10; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX - 100, this.centerY + i * 10);
            this.ctx.lineTo(this.centerX + 100, this.centerY + i * 10);
            this.ctx.stroke();
        }
        
        // Vertical lines
        for (let i = -10; i <= 10; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX + i * 10, this.centerY - 100);
            this.ctx.lineTo(this.centerX + i * 10, this.centerY + 100);
            this.ctx.stroke();
        }
    }

    animate() {
        this.ctx.fillStyle = 'rgba(0, 10, 30, 0.3)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawCentralSphere();
        this.drawOrbitRings();
        this.drawLaserBeams();

        this.particles.forEach(particle => {
            particle.update();
            particle.draw(this.ctx);
        });

        requestAnimationFrame(() => this.animate());
    }
}


