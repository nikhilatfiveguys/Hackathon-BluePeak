import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { cn } from '../../utils/cn';
import { ONBOARDING_STEPS } from '../../utils/constants';

interface ProgressTrackerProps {
  currentStep: number;
}

export function ProgressTracker({ currentStep }: ProgressTrackerProps) {
  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Onboarding Progress</h3>
          <span className="text-sm font-semibold text-primary-600">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {ONBOARDING_STEPS.map((step, index) => {
          const status = 
            index < currentStep ? 'completed' :
            index === currentStep ? 'current' :
            'upcoming';
          
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                "flex items-start gap-4 p-4 rounded-lg transition-colors",
                status === 'current' && "bg-primary-50 border border-primary-200"
              )}
            >
              <div className="flex-shrink-0 mt-0.5">
                {status === 'completed' && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring' }}
                  >
                    <CheckCircle2 className="w-6 h-6 text-success" />
                  </motion.div>
                )}
                {status === 'current' && (
                  <Clock className="w-6 h-6 text-primary-600" />
                )}
                {status === 'upcoming' && (
                  <Circle className="w-6 h-6 text-gray-300" />
                )}
              </div>
              <div className="flex-1">
                <h4 className={cn(
                  "text-sm font-medium",
                  status === 'completed' && "text-gray-900",
                  status === 'current' && "text-primary-700",
                  status === 'upcoming' && "text-gray-500"
                )}>
                  {step.title}
                </h4>
                <p className="text-xs text-gray-600 mt-1">
                  {step.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

