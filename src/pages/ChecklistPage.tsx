import { motion } from 'framer-motion';
import { Layout } from '../components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { ProgressTracker } from '../components/onboarding/ProgressTracker';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { ONBOARDING_STEPS } from '../utils/constants';

export function ChecklistPage() {
  const currentStep = 1; // Discovery step

  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Onboarding Checklist
          </h1>
          <p className="text-lg text-gray-600">
            Track your progress through each step of the onboarding process
          </p>
        </motion.div>

        {/* Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Your Progress</CardTitle>
              <CardDescription>
                Complete each step to finish your onboarding
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressTracker currentStep={currentStep} />
            </CardContent>
          </Card>
        </motion.div>

        {/* Detailed Checklist */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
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
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <Card className={status === 'current' ? 'border-primary-200 bg-primary-50' : ''}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 mt-1">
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
                        <h3 className={`
                          text-lg font-semibold mb-1
                          ${status === 'completed' ? 'text-gray-900' : ''}
                          ${status === 'current' ? 'text-primary-700' : ''}
                          ${status === 'upcoming' ? 'text-gray-500' : ''}
                        `}>
                          {step.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">
                          {step.description}
                        </p>
                        {status === 'current' && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="inline-block"
                          >
                            <span className="text-xs font-medium text-primary-600 bg-primary-100 px-2 py-1 rounded">
                              In Progress
                            </span>
                          </motion.div>
                        )}
                        {status === 'completed' && (
                          <span className="text-xs font-medium text-success bg-success/10 px-2 py-1 rounded">
                            Completed
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </Layout>
  );
}

