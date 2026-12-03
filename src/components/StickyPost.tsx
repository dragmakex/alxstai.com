import { useEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useScroll, useTransform } from 'framer-motion';

interface StickyPostProps {
  username: string;
  message: string;
  timestamp: Date;
}

function StickyPost({ username, message, timestamp }: StickyPostProps) {
    const ref = useRef<HTMLDivElement | null>(null);
    const safeMessage = message.replace(/target=['"]_blank['"]/g, "target='_blank' rel='noopener noreferrer'");

    // Progress runs from "card top hits the viewport top" to "card fully gone",
    // and the blur only occupies the last third of it — so a long post stays
    // sharp until roughly two thirds of it has scrolled away.
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const filter = useTransform(scrollYProgress, [0, 0.7, 1], ['blur(0px)', 'blur(0px)', 'blur(6px)']);
    const fade = useTransform(scrollYProgress, [0, 0.7, 1], [1, 1, 0.3]);

    // The entrance and the scroll fade live on the card itself: glass only sees
    // the video while no ancestor carries a filter or an opacity of its own.
    const entrance = useMotionValue(0);
    const opacity = useTransform(() => entrance.get() * fade.get());
    const y = useTransform(entrance, [0, 1], [16, 0]);

    useEffect(() => {
        const controls = animate(entrance, 1, { duration: 0.7, delay: 1, ease: 'easeInOut' });
        return () => controls.stop();
    }, [entrance]);

  return (
    <motion.div ref={ref} style={{ filter, opacity, y }} className="glass glass-dense rounded-3xl p-5 my-5 mx-5 dark:text-gray-300">
      <p className="text-xl font-bold mb-2">{username}</p>
      <p dangerouslySetInnerHTML={{ __html: safeMessage }}></p>
      <p className="text-gray-700 dark:text-gray-400 text-sm">{timestamp.toLocaleString('de', { timeZone: 'UTC' })} UTC</p>
    </motion.div>
  );
}

export default StickyPost;
