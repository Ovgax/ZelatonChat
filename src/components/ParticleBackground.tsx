import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  type: 'pixel' | 'dot' | 'diamond';
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const particles: Particle[] = [];
    const colors = ['#8b5cf6', '#06b6d4', '#ec4899', '#10b981', '#f59e0b', '#6366f1'];
    const types: Particle['type'][] = ['pixel', 'dot', 'diamond'];
    let mouseX = -100;
    let mouseY = -100;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    function createParticle(): Particle {
      return {
        x: Math.random() * canvas!.width,
        y: canvas!.height + 10 + Math.random() * 50,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(Math.random() * 1.2 + 0.3),
        size: Math.random() * 3 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.4 + 0.1,
        life: 0,
        maxLife: Math.random() * 400 + 200,
        type: types[Math.floor(Math.random() * types.length)],
      };
    }

    // Create some initial particles
    for (let i = 0; i < 30; i++) {
      const p = createParticle();
      p.y = Math.random() * canvas.height;
      p.life = Math.random() * p.maxLife * 0.5;
      particles.push(p);
    }

    function drawPixel(x: number, y: number, size: number, color: string, alpha: number) {
      ctx!.save();
      ctx!.globalAlpha = alpha;
      ctx!.fillStyle = color;
      ctx!.shadowBlur = 12;
      ctx!.shadowColor = color;
      // Pixel-perfect square
      const px = Math.floor(x / 2) * 2;
      const py = Math.floor(y / 2) * 2;
      ctx!.fillRect(px, py, size * 2, size * 2);
      ctx!.restore();
    }

    function drawDot(x: number, y: number, size: number, color: string, alpha: number) {
      ctx!.save();
      ctx!.globalAlpha = alpha;
      ctx!.fillStyle = color;
      ctx!.shadowBlur = 20;
      ctx!.shadowColor = color;
      ctx!.beginPath();
      ctx!.arc(x, y, size, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();
    }

    function drawDiamond(x: number, y: number, size: number, color: string, alpha: number) {
      ctx!.save();
      ctx!.globalAlpha = alpha;
      ctx!.fillStyle = color;
      ctx!.shadowBlur = 15;
      ctx!.shadowColor = color;
      ctx!.translate(x, y);
      ctx!.rotate(Math.PI / 4);
      ctx!.fillRect(-size, -size, size * 2, size * 2);
      ctx!.restore();
    }

    let frame = 0;

    function animate() {
      frame++;
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);

      // Spawn particles
      if (particles.length < 50 && Math.random() < 0.1) {
        particles.push(createParticle());
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Mouse interaction - gentle repulsion
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100 && dist > 0) {
          p.vx += (dx / dist) * 0.02;
          p.vy += (dy / dist) * 0.02;
        }

        // Slight horizontal wave
        p.vx += Math.sin(frame * 0.01 + p.y * 0.01) * 0.003;

        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        // Dampen velocity
        p.vx *= 0.999;

        const lifeRatio = p.life / p.maxLife;
        const currentAlpha = p.alpha * (1 - lifeRatio) * (lifeRatio < 0.1 ? lifeRatio * 10 : 1);

        if (p.type === 'pixel') {
          drawPixel(p.x, p.y, p.size, p.color, currentAlpha);
        } else if (p.type === 'dot') {
          drawDot(p.x, p.y, p.size, p.color, currentAlpha);
        } else {
          drawDiamond(p.x, p.y, p.size * 0.8, p.color, currentAlpha);
        }

        if (p.life >= p.maxLife || p.y < -20 || p.x < -20 || p.x > canvas!.width + 20) {
          particles.splice(i, 1);
        }
      }

      // Draw subtle connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            const lr1 = particles[i].life / particles[i].maxLife;
            const lr2 = particles[j].life / particles[j].maxLife;
            const lineAlpha = 0.03 * (1 - dist / 100) * (1 - lr1) * (1 - lr2);
            ctx!.save();
            ctx!.globalAlpha = lineAlpha;
            ctx!.strokeStyle = particles[i].color;
            ctx!.lineWidth = 0.5;
            ctx!.beginPath();
            ctx!.moveTo(particles[i].x, particles[i].y);
            ctx!.lineTo(particles[j].x, particles[j].y);
            ctx!.stroke();
            ctx!.restore();
          }
        }
      }

      // Draw mouse glow
      if (mouseX > 0 && mouseY > 0) {
        ctx!.save();
        const gradient = ctx!.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 80);
        gradient.addColorStop(0, 'rgba(139, 92, 246, 0.03)');
        gradient.addColorStop(1, 'transparent');
        ctx!.fillStyle = gradient;
        ctx!.fillRect(mouseX - 80, mouseY - 80, 160, 160);
        ctx!.restore();
      }

      animationId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
    />
  );
}
