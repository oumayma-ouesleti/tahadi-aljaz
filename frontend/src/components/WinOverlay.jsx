import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'

export default function WinOverlay({ show, onClose, username }) {
  useEffect(() => {
    if (show) {
      // Fire confetti
      const fire = (angle, origin) => {
        confetti({
          particleCount: 80,
          spread: 70,
          angle,
          origin,
          colors: ['#5B8A72', '#D4AF37', '#7FB069', '#F2E8CF', '#fff'],
        })
      }
      const t = setTimeout(() => {
        fire(60, { x: 0, y: 0.6 })
        fire(120, { x: 1, y: 0.6 })
        setTimeout(() => fire(90, { x: 0.5, y: 0.5 }), 300)
      }, 100)
      return () => clearTimeout(t)
    }
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="win-overlay"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="bg-white rounded-4xl p-12 text-center max-w-sm mx-4 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <motion.div
              animate={{ rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: 2 }}
              className="text-8xl mb-6 inline-block"
            >
              🏆
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-3xl font-black text-gray-900 mb-2">ألف مبروك!</h2>
              <p className="text-gray-600 text-lg mb-4">
                لقد أنهيت جميع المهام أولاً
              </p>
              <div className="bg-accent/10 rounded-2xl p-4 mb-6">
                <p className="text-accent font-black text-2xl">+1 نقطة 🎯</p>
              </div>

              {/* Stars */}
              <div className="flex justify-center gap-2 mb-6">
                {['⭐', '⭐', '⭐'].map((s, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5 + i * 0.15 }}
                    className="text-3xl"
                  >{s}</motion.span>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="btn-primary w-full"
              >
                رائع! 🚀
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
