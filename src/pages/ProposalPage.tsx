import { motion } from 'framer-motion';
import { Layout } from '../components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Download, Share2, CheckCircle2 } from 'lucide-react';

const proposalSections = [
  {
    title: 'Executive Summary',
    content: 'Based on our discovery session, we\'ve identified key opportunities to accelerate your growth through strategic marketing initiatives.',
  },
  {
    title: 'Goals & Objectives',
    content: 'Primary objectives include increasing brand awareness, generating qualified leads, and establishing thought leadership in your industry.',
  },
  {
    title: 'Strategy & Tactics',
    content: 'Our approach combines content marketing, paid advertising, SEO optimization, and email marketing campaigns tailored to your target audience.',
  },
  {
    title: 'Timeline',
    content: 'Phase 1 (Months 1-2): Foundation and setup. Phase 2 (Months 3-4): Campaign launch and optimization. Phase 3 (Months 5-6): Scale and refine.',
  },
  {
    title: 'Pricing & Investment',
    content: 'Custom pricing based on your specific needs and goals. Includes dedicated account management, monthly reporting, and ongoing optimization.',
  },
];

export function ProposalPage() {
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
            Your Custom Proposal
          </h1>
          <p className="text-lg text-gray-600">
            Tailored marketing strategy based on your discovery session
          </p>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-4 mb-8"
        >
          <Button>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="secondary">
            <Share2 className="w-4 h-4 mr-2" />
            Share Link
          </Button>
        </motion.div>

        {/* Proposal Content */}
        <div className="space-y-6">
          {proposalSections.map((section, index) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary-600" />
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">
                    {section.content}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8"
        >
          <Card className="bg-gradient-to-br from-primary-50 to-white border-primary-200">
            <CardHeader>
              <CardTitle>Ready to Get Started?</CardTitle>
              <CardDescription>
                Review the proposal and let us know if you'd like to proceed or request any changes.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-4">
              <Button className="flex-1">
                Approve & Continue
              </Button>
              <Button variant="secondary" className="flex-1">
                Request Changes
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}

