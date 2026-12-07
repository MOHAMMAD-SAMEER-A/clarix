import { Meeting } from '@/types/clarix';

export const SEED_MEETINGS: Meeting[] = [
  {
    id: 'fintech-mobile-redesign',
    title: 'FinTech Mobile App Redesign — Client Kickoff',
    clientName: 'VeloPay Financial',
    platform: 'Google Meet',
    date: '2026-12-05',
    duration: '54 mins',
    durationMinutes: 54,
    participants: [
      { name: 'Marcus Vance', role: 'VP of Product (Client)', side: 'client' },
      { name: 'Elena Rostova', role: 'Head of Compliance (Client)', side: 'client' },
      { name: 'Priya Nair', role: 'Engagement Lead (Host)', side: 'internal' },
      { name: 'Liam Chen', role: 'Associate PM (Note-taker)', side: 'internal' },
      { name: 'Jordan Brooks', role: 'Staff Mobile Architect', side: 'internal' },
    ],
    status: 'Needs Clarification',
    sourceEngine: 'gemini',
    brief: {
      executiveSummary:
        'VeloPay is overhauling its iOS and Android consumer banking app ahead of a Series C expansion. Phase 1 prioritizes biometric KYC onboarding, instant card controls, and Apple Pay/Google Pay provisioning, anchored by a non-negotiable May 12 compliance readiness cutoff.',
      confirmedRequirements: [
        {
          id: 'req-1',
          title: 'Biometric KYC + Liveness Verification Flow',
          detail:
            'Integrate Persona SDK with passive liveness check and instant SSN/passport OCR during signup.',
          priority: 'P0',
          owner: 'Jordan Brooks',
          timestamp: '06:18',
        },
        {
          id: 'req-2',
          title: 'Instant Virtual Card & Freeze Controls',
          detail:
            'Users must receive an active virtual debit card immediately post-KYC with single-tap freeze and spending limits.',
          priority: 'P0',
          owner: 'Priya Nair',
          timestamp: '14:42',
        },
        {
          id: 'req-3',
          title: 'Apple Pay & Google Pay Tokenization',
          detail:
            'In-app push provisioning into Apple Wallet and Google Wallet is required in Phase 1 prior to public launch.',
          priority: 'P0',
          owner: 'Jordan Brooks',
          timestamp: '21:10',
        },
        {
          id: 'req-4',
          title: 'Immutable Audit Trail for Limit Changes',
          detail:
            'Every card freeze, PIN reset, and daily withdrawal change must emit a signed webhook event to VeloPay compliance ledger.',
          priority: 'P1',
          owner: 'Jordan Brooks',
          timestamp: '31:05',
        },
      ],
      hardConstraints: [
        'SOC 2 Type II & sponsor bank compliance sign-off requires code freeze by May 12 (non-negotiable).',
        'No third-party analytics SDKs (Mixpanel/Amplitude) may log raw PII or partial account numbers.',
        'Must support iOS 16+ and Android 13+ on day one with React Native New Architecture.',
      ],
      budgetAndScopeSignals: [
        'Total Phase 1 budget cap is strictly $145,000 fixed-bid; crypto wallet & peer-to-peer splits deferred to Phase 2.',
        'Client hinted at adding Spanish localization "if time permits" — treat as out-of-scope unless formal CR is signed.',
      ],
      deadlinesAndOwners: [
        {
          id: 'dl-1',
          milestone: 'Interactive Figma Prototype Sign-Off',
          date: 'April 14, 2027',
          owner: 'Priya Nair',
          isHardConstraint: false,
          timestamp: '18:24',
        },
        {
          id: 'dl-2',
          milestone: 'Sponsor Bank Compliance & KYC Freeze',
          date: 'May 12, 2027',
          owner: 'Elena Rostova & Jordan Brooks',
          isHardConstraint: true,
          timestamp: '26:50',
        },
        {
          id: 'dl-3',
          milestone: 'Public App Store Beta Launch',
          date: 'May 28, 2027',
          owner: 'Marcus Vance',
          isHardConstraint: false,
          timestamp: '43:15',
        },
      ],
      ambiguities: [
        {
          id: 'amb-1',
          quote: 'We need to make the onboarding super fast—under a minute if possible.',
          speaker: 'Marcus Vance',
          timestamp: '05:44',
          riskReason:
            '"Super fast" is unmeasurable. Third-party KYC verification and OFAC sanctions checks introduce 8–22s external API latency.',
          clarificationQuestion:
            'Does "under a minute" refer strictly to user form input time, or end-to-end verification including third-party KYC/OFAC API callbacks?',
          severity: 'high',
          resolved: false,
        },
        {
          id: 'amb-2',
          quote: 'Let’s keep Phase 1 lean so we don’t blow through the retainer early.',
          speaker: 'Marcus Vance',
          timestamp: '12:09',
          riskReason:
            'Client simultaneously asked for Apple Pay provisioning and full dark mode, which conflict with a "lean" Phase 1 engineering budget.',
          clarificationQuestion:
            'If Apple Pay push provisioning consumes 3 weeks of native bridge engineering, would you prefer to defer custom dark mode or transaction categorization to Phase 2?',
          severity: 'high',
          resolved: false,
        },
        {
          id: 'amb-3',
          quote: 'Make the card management screen feel similar to Revolut’s card freeze UX.',
          speaker: 'Marcus Vance',
          timestamp: '15:18',
          riskReason:
            'Revolut includes disposable single-use virtual cards, geo-security toggles, and animated 3D cards. Unclear which exact behaviors are expected.',
          clarificationQuestion:
            'Which specific Revolut card controls are required in V1—solely tap-to-freeze and monthly spend caps, or also disposable single-use cards and location-based security?',
          severity: 'medium',
          resolved: false,
        },
      ],
    },
    catchUp: {
      twoMinuteSummary:
        'VeloPay confirmed a $145K Phase 1 budget to rebuild their consumer mobile app before a hard May 12 compliance freeze. Core P0 scope includes Persona biometric KYC, instant virtual cards, and Apple/Google Pay push provisioning. Compliance blocked Mixpanel PII tracking and flagged May 12 as immovable due to sponsor bank audits.',
      decisionsMade: [
        {
          id: 'dec-1',
          text: 'Selected Persona SDK over Onfido for passive liveness KYC verification.',
          timestamp: '07:02',
          speaker: 'Jordan Brooks',
        },
        {
          id: 'dec-2',
          text: 'Deferred P2P split payments and crypto vault tabs to Phase 2.',
          timestamp: '13:30',
          speaker: 'Marcus Vance',
        },
        {
          id: 'dec-3',
          text: 'Mandated May 12 code freeze for sponsor bank security review.',
          timestamp: '26:50',
          speaker: 'Elena Rostova',
        },
      ],
      assignedToYou: [
        {
          id: 'asg-1',
          task: 'Deliver React Native bridge spike estimate for Apple Pay In-App Provisioning',
          owner: 'Jordan Brooks',
          due: 'Friday, Dec 11',
          timestamp: '22:05',
        },
        {
          id: 'asg-2',
          task: 'Send Figma clickable prototype milestone schedule & scope matrix',
          owner: 'Priya Nair',
          due: 'Monday, Dec 14',
          timestamp: '18:40',
        },
        {
          id: 'asg-3',
          task: 'Share SOC 2 PII redaction checklist for mobile telemetry',
          owner: 'Liam Chen',
          due: 'Wednesday, Dec 16',
          timestamp: '33:12',
        },
      ],
      tensionRiskMoments: [
        {
          id: 'ten-1',
          title: 'Compliance Pushback on Analytics Telemetry',
          detail:
            'Elena firmly interrupted Marcus when he requested session-replay tools, citing sponsor bank PCI/SOC 2 violations if user screens are recorded.',
          timestamp: '29:40',
          speaker: 'Elena Rostova',
        },
        {
          id: 'ten-2',
          title: 'Phase 1 Timeline Compression',
          detail:
            'Marcus assumed May 20 was the compliance handoff, until Elena corrected him mid-call that sponsor bank review closes May 12.',
          timestamp: '26:50',
          speaker: 'Elena Rostova',
        },
      ],
      keyDecisionsTimeline: [
        {
          id: 'tl-1',
          timestamp: '05:44',
          label: 'Onboarding SLA Target',
          detail: 'Marcus requested "super fast" <1 min onboarding experience.',
        },
        {
          id: 'tl-2',
          timestamp: '12:09',
          label: 'Budget Cap Locked ($145K)',
          detail: 'Phase 1 budget capped at $145,000; crypto & P2P deferred.',
        },
        {
          id: 'tl-3',
          timestamp: '21:10',
          label: 'Apple/Google Pay Promoted to P0',
          detail: 'Digital wallet tokenization moved from Phase 2 into Phase 1.',
        },
        {
          id: 'tl-4',
          timestamp: '26:50',
          label: 'May 12 Hard Compliance Freeze',
          detail: 'Elena locked May 12 as the immovable sponsor bank audit cutoff.',
        },
      ],
    },
    transcript: [
      {
        id: 't-1',
        timestamp: '01:15',
        seconds: 75,
        speaker: 'Priya Nair',
        role: 'Engagement Lead',
        text: 'Thanks everyone for joining the VeloPay mobile redesign kickoff. Today we want to lock Phase 1 scope, compliance guardrails, and target dates.',
      },
      {
        id: 't-2',
        timestamp: '05:44',
        seconds: 344,
        speaker: 'Marcus Vance',
        role: 'VP of Product',
        text: 'Our biggest drop-off right now is signup. We need to make the onboarding super fast—under a minute if possible.',
        tag: 'ambiguity',
      },
      {
        id: 't-3',
        timestamp: '06:18',
        seconds: 378,
        speaker: 'Elena Rostova',
        role: 'Head of Compliance',
        text: 'Even with speed, we must run biometric KYC with passive liveness and instant passport or SSN OCR through Persona SDK.',
        tag: 'requirement',
      },
      {
        id: 't-4',
        timestamp: '07:02',
        seconds: 422,
        speaker: 'Jordan Brooks',
        role: 'Staff Mobile Architect',
        text: 'Got it. We will standardize on the Persona native SDK instead of Onfido so liveness checks stay inside the app.',
        tag: 'decision',
      },
      {
        id: 't-5',
        timestamp: '12:09',
        seconds: 729,
        speaker: 'Marcus Vance',
        role: 'VP of Product',
        text: 'Let’s keep Phase 1 lean so we don’t blow through the retainer early. Our approved budget cap for Phase 1 is $145,000.',
        tag: 'ambiguity',
      },
      {
        id: 't-6',
        timestamp: '13:30',
        seconds: 810,
        speaker: 'Marcus Vance',
        role: 'VP of Product',
        text: 'Crypto wallet custody and peer-to-peer bill splitting can definitely wait until Phase 2.',
        tag: 'decision',
      },
      {
        id: 't-7',
        timestamp: '14:42',
        seconds: 882,
        speaker: 'Marcus Vance',
        role: 'VP of Product',
        text: 'Right after KYC passes, users must get an instant virtual debit card with one-tap freeze and daily spending limits.',
        tag: 'requirement',
      },
      {
        id: 't-8',
        timestamp: '15:18',
        seconds: 918,
        speaker: 'Marcus Vance',
        role: 'VP of Product',
        text: 'Make the card management screen feel similar to Revolut’s card freeze UX.',
        tag: 'ambiguity',
      },
      {
        id: 't-9',
        timestamp: '18:24',
        seconds: 1104,
        speaker: 'Priya Nair',
        role: 'Engagement Lead',
        text: 'We can have the interactive Figma prototype ready for your sign-off by April 14 so engineering sprints stay on track.',
        tag: 'deadline',
      },
      {
        id: 't-10',
        timestamp: '21:10',
        seconds: 1270,
        speaker: 'Marcus Vance',
        role: 'VP of Product',
        text: 'One non-negotiable for marketing: Apple Pay and Google Pay push provisioning has to ship in Phase 1, not Phase 2.',
        tag: 'requirement',
      },
      {
        id: 't-11',
        timestamp: '22:05',
        seconds: 1325,
        speaker: 'Jordan Brooks',
        role: 'Staff Mobile Architect',
        text: 'Understood. I will deliver the Apple Wallet entitlement and React Native bridge spike estimate by Friday, December 11.',
        tag: 'decision',
      },
      {
        id: 't-12',
        timestamp: '26:50',
        seconds: 1610,
        speaker: 'Elena Rostova',
        role: 'Head of Compliance',
        text: 'Correction on dates: our sponsor bank compliance freeze is May 12, not May 20. Every KYC and tokenization flow must be frozen for audit on May 12.',
        tag: 'deadline',
      },
      {
        id: 't-13',
        timestamp: '29:40',
        seconds: 1780,
        speaker: 'Elena Rostova',
        role: 'Head of Compliance',
        text: 'And to be crystal clear—no session replay tools or third-party analytics SDKs like Mixpanel can ever log PII or partial card numbers.',
        tag: 'requirement',
      },
      {
        id: 't-14',
        timestamp: '31:05',
        seconds: 1865,
        speaker: 'Elena Rostova',
        role: 'Head of Compliance',
        text: 'Every card freeze, PIN reset, and spend limit change also has to emit a signed webhook to our immutable compliance ledger.',
        tag: 'requirement',
      },
      {
        id: 't-15',
        timestamp: '33:12',
        seconds: 1992,
        speaker: 'Liam Chen',
        role: 'Associate PM',
        text: 'I will pull together the SOC 2 PII redaction checklist for mobile telemetry by next Wednesday.',
      },
      {
        id: 't-16',
        timestamp: '43:15',
        seconds: 2595,
        speaker: 'Marcus Vance',
        role: 'VP of Product',
        text: 'Great, assuming May 12 audit passes, we will open the public App Store beta on May 28.',
        tag: 'deadline',
      },
    ],
    sampleTeammateNotes: `VeloPay Mobile Redesign Notes (Liam)
- Client wants fast onboarding under 1 minute using Onfido or Persona.
- Virtual debit card with freeze button and spending limits.
- Budget is around $165k for Phase 1.
- Figma prototype due April 14.
- Compliance freeze deadline is May 20, public beta May 28.
- Crypto wallet and P2P splits deferred to Phase 2.
- Install Mixpanel for funnel analytics on signup drop-off.`,
    savedAudit: {
      alignmentScore: 62,
      summary:
        'Teammate captured the core virtual card and Figma dates accurately, but missed 3 critical compliance/wallet requirements and recorded incorrect budget ($165k vs $145k), wrong freeze date (May 20 vs May 12), and prohibited Mixpanel analytics.',
      verifiedPoints: [
        {
          id: 'ver-1',
          noteExcerpt: 'Virtual debit card with freeze button and spending limits.',
          transcriptEvidence:
            'Users must get an instant virtual debit card with one-tap freeze and daily spending limits.',
          timestamp: '14:42',
        },
        {
          id: 'ver-2',
          noteExcerpt: 'Figma prototype due April 14; public beta May 28.',
          transcriptEvidence:
            'Interactive Figma prototype ready by April 14; public App Store beta on May 28.',
          timestamp: '18:24',
        },
        {
          id: 'ver-3',
          noteExcerpt: 'Crypto wallet and P2P splits deferred to Phase 2.',
          transcriptEvidence:
            'Crypto wallet custody and peer-to-peer bill splitting can wait until Phase 2.',
          timestamp: '13:30',
        },
      ],
      missedRequirements: [
        {
          id: 'mis-1',
          title: 'Apple Pay & Google Pay Push Provisioning (Promoted to P0)',
          clientQuote:
            'Apple Pay and Google Pay push provisioning has to ship in Phase 1, not Phase 2.',
          timestamp: '21:10',
          impact: 'critical',
        },
        {
          id: 'mis-2',
          title: 'Signed Compliance Ledger Webhooks',
          clientQuote:
            'Every card freeze, PIN reset, and spend limit change also has to emit a signed webhook to our immutable compliance ledger.',
          timestamp: '31:05',
          impact: 'critical',
        },
        {
          id: 'mis-3',
          title: 'Biometric Passive Liveness Standard (Persona Locked)',
          clientQuote:
            'We will standardize on the Persona native SDK instead of Onfido so liveness checks stay inside the app.',
          timestamp: '07:02',
          impact: 'moderate',
        },
      ],
      misheardConflicts: [
        {
          id: 'con-1',
          teammateWrote: 'Compliance freeze deadline is May 20.',
          clientActuallySaid:
            'Our sponsor bank compliance freeze is May 12, not May 20.',
          timestamp: '26:50',
          severity: 'high',
        },
        {
          id: 'con-2',
          teammateWrote: 'Budget is around $165k for Phase 1.',
          clientActuallySaid:
            'Our approved budget cap for Phase 1 is $145,000.',
          timestamp: '12:09',
          severity: 'high',
        },
        {
          id: 'con-3',
          teammateWrote: 'Install Mixpanel for funnel analytics on signup drop-off.',
          clientActuallySaid:
            'No session replay tools or third-party analytics SDKs like Mixpanel can ever log PII or partial card numbers.',
          timestamp: '29:40',
          severity: 'high',
        },
      ],
      auditedAt: '2026-12-05T14:22:00Z',
    },
    chatHistory: [
      {
        id: 'chat-seed-1',
        role: 'assistant',
        content:
          'I have indexed all 54 minutes of the VeloPay kickoff call. Ask me anything about compliance rules, budget caps, deadlines, or action items—every answer is grounded directly in the transcript.',
        citations: [
          {
            timestamp: '26:50',
            speaker: 'Elena Rostova',
            quote: 'Our sponsor bank compliance freeze is May 12, not May 20.',
          },
        ],
        createdAt: '2026-12-05T14:25:00Z',
      },
    ],
  },
  {
    id: 'enterprise-cloud-migration',
    title: 'Enterprise Cloud Migration — Scope Alignment',
    clientName: 'NordStar Logistics',
    platform: 'Microsoft Teams',
    date: '2026-12-04',
    duration: '42 mins',
    durationMinutes: 42,
    participants: [
      { name: 'Henrik Lindqvist', role: 'CTO (Client)', side: 'client' },
      { name: 'Sonia Patel', role: 'CISO (Client)', side: 'client' },
      { name: 'Devon Brooks', role: 'Principal Cloud Architect (Host)', side: 'internal' },
      { name: 'Maya Lin', role: 'Delivery Manager', side: 'internal' },
    ],
    status: 'Aligned',
    sourceEngine: 'gemini',
    brief: {
      executiveSummary:
        'NordStar Logistics is migrating 18 legacy ERP & warehouse microservices from on-prem VMware to AWS EKS. Security mandated strict EU/US regional data residency and zero public S3 buckets, while CTO Henrik enforced a hard June 28 cutover ahead of Q3 freight freeze.',
      confirmedRequirements: [
        {
          id: 'nc-req-1',
          title: 'AWS EKS Multi-AZ Migration (18 Services)',
          detail:
            'Containerize and migrate 18 core warehouse telemetry and dispatch services onto EKS with Terraform IaC.',
          priority: 'P0',
          owner: 'Devon Brooks',
          timestamp: '04:50',
        },
        {
          id: 'nc-req-2',
          title: 'Zero-Downtime Blue/Green Database Cutover',
          detail:
            'Use AWS DMS continuous replication to migrate 4.2TB PostgreSQL ledger with under 90 seconds failover.',
          priority: 'P0',
          owner: 'Devon Brooks',
          timestamp: '16:12',
        },
        {
          id: 'nc-req-3',
          title: 'ISO-27001 Private VPC & KMS CMK Encryption',
          detail:
            'All S3 buckets must enforce Block Public Access and Customer-Managed KMS keys across eu-central-1 and us-east-1.',
          priority: 'P0',
          owner: 'Sonia Patel',
          timestamp: '23:35',
        },
      ],
      hardConstraints: [
        'Data residency locked strictly to eu-central-1 (Frankfurt) and us-east-1 (Virginia).',
        'No migration cutover allowed during Q3 peak freight window starting July 1.',
        'Total cloud migration professional services ceiling is $180,000.',
      ],
      budgetAndScopeSignals: [
        'Professional services budget ceiling fixed at $180,000; FinOps dashboarding requested as an optional add-on.',
        'Client prefers Terraform Cloud over CDK so their internal SRE team can maintain modules post-handoff.',
      ],
      deadlinesAndOwners: [
        {
          id: 'nc-dl-1',
          milestone: 'Landing Zone & VPC Terraform Approval',
          date: 'May 19, 2027',
          owner: 'Devon Brooks',
          isHardConstraint: false,
          timestamp: '11:40',
        },
        {
          id: 'nc-dl-2',
          milestone: 'Production Weekend Cutover (Hard Cutoff)',
          date: 'June 28, 2027',
          owner: 'Henrik Lindqvist & Devon Brooks',
          isHardConstraint: true,
          timestamp: '31:18',
        },
      ],
      ambiguities: [
        {
          id: 'nc-amb-1',
          quote: 'We want observability to be comprehensive without blowing up our Datadog bill.',
          speaker: 'Henrik Lindqvist',
          timestamp: '28:05',
          riskReason:
            '"Comprehensive without blowing up Datadog bill" gives no log retention window, sampling rate, or monthly telemetry spend target.',
          clarificationQuestion:
            'What is your target monthly Datadog/observability spend cap, and should we route high-volume debug logs to S3 Glacier after 7 days?',
          severity: 'medium',
          resolved: false,
        },
      ],
    },
    catchUp: {
      twoMinuteSummary:
        'NordStar confirmed a $180K budget ceiling for migrating 18 microservices to AWS EKS using Terraform. CISO Sonia locked data residency to eu-central-1 and us-east-1 with KMS encryption, while CTO Henrik set June 28 as the final cutover date before Q3 peak freight lockdown.',
      decisionsMade: [
        {
          id: 'nc-dec-1',
          text: 'Standardized IaC on Terraform modules instead of AWS CDK.',
          timestamp: '09:15',
          speaker: 'Henrik Lindqvist',
        },
        {
          id: 'nc-dec-2',
          text: 'Selected AWS DMS blue/green strategy for <90s database failover.',
          timestamp: '16:12',
          speaker: 'Devon Brooks',
        },
      ],
      assignedToYou: [
        {
          id: 'nc-asg-1',
          task: 'Publish Terraform VPC & KMS security architecture blueprint',
          owner: 'Devon Brooks',
          due: 'Tuesday, Dec 15',
          timestamp: '24:40',
        },
        {
          id: 'nc-asg-2',
          task: 'Finalize June 28 weekend cutover runbook with SRE leads',
          owner: 'Maya Lin',
          due: 'Thursday, Dec 17',
          timestamp: '32:00',
        },
      ],
      tensionRiskMoments: [
        {
          id: 'nc-ten-1',
          title: 'Q3 Freight Freeze Conflict Resolved',
          detail:
            'Delivery proposed July 15 for safety margin, which Henrik immediately rejected because Q3 shipping freeze starts July 1.',
          timestamp: '31:18',
          speaker: 'Henrik Lindqvist',
        },
      ],
      keyDecisionsTimeline: [
        {
          id: 'nc-tl-1',
          timestamp: '04:50',
          label: '18 EKS Services Scoped',
          detail: 'Confirmed containerization scope and $180k services budget.',
        },
        {
          id: 'nc-tl-2',
          timestamp: '23:35',
          label: 'ISO-27001 Region & KMS Lock',
          detail: 'Frankfurt & Virginia only, zero public S3 access.',
        },
        {
          id: 'nc-tl-3',
          timestamp: '31:18',
          label: 'June 28 Hard Cutover Locked',
          detail: 'Must finish before July 1 Q3 freight freeze.',
        },
      ],
    },
    transcript: [
      {
        id: 'nc-t-1',
        timestamp: '04:50',
        seconds: 290,
        speaker: 'Henrik Lindqvist',
        role: 'CTO',
        text: 'We need all 18 warehouse and dispatch microservices moved off VMware onto AWS EKS within our $180,000 services cap.',
        tag: 'requirement',
      },
      {
        id: 'nc-t-2',
        timestamp: '09:15',
        seconds: 555,
        speaker: 'Henrik Lindqvist',
        role: 'CTO',
        text: 'Our SREs only maintain Terraform—please do not use AWS CDK for the landing zone.',
        tag: 'decision',
      },
      {
        id: 'nc-t-3',
        timestamp: '11:40',
        seconds: 700,
        speaker: 'Devon Brooks',
        role: 'Principal Cloud Architect',
        text: 'We will submit the Terraform Landing Zone and VPC design for sign-off by May 19.',
        tag: 'deadline',
      },
      {
        id: 'nc-t-4',
        timestamp: '16:12',
        seconds: 972,
        speaker: 'Devon Brooks',
        role: 'Principal Cloud Architect',
        text: 'For the 4.2TB Postgres ledger, AWS DMS continuous replication will keep cutover downtime under 90 seconds.',
        tag: 'requirement',
      },
      {
        id: 'nc-t-5',
        timestamp: '23:35',
        seconds: 1415,
        speaker: 'Sonia Patel',
        role: 'CISO',
        text: 'ISO-27001 mandates zero public S3 buckets, Customer-Managed KMS keys, and workloads restricted strictly to eu-central-1 and us-east-1.',
        tag: 'requirement',
      },
      {
        id: 'nc-t-6',
        timestamp: '24:40',
        seconds: 1480,
        speaker: 'Devon Brooks',
        role: 'Principal Cloud Architect',
        text: 'I will share the VPC and KMS blueprint by Tuesday for security review.',
      },
      {
        id: 'nc-t-7',
        timestamp: '28:05',
        seconds: 1685,
        speaker: 'Henrik Lindqvist',
        role: 'CTO',
        text: 'We want observability to be comprehensive without blowing up our Datadog bill.',
        tag: 'ambiguity',
      },
      {
        id: 'nc-t-8',
        timestamp: '31:18',
        seconds: 1878,
        speaker: 'Henrik Lindqvist',
        role: 'CTO',
        text: 'We cannot cut over on July 15—our Q3 freight freeze starts July 1. Production cutover must happen the weekend of June 28.',
        tag: 'deadline',
      },
      {
        id: 'nc-t-9',
        timestamp: '32:00',
        seconds: 1920,
        speaker: 'Maya Lin',
        role: 'Delivery Manager',
        text: 'Locked in. I will coordinate the June 28 cutover runbook with your SRE leads by Thursday.',
        tag: 'decision',
      },
    ],
    sampleTeammateNotes: `NordStar Cloud Migration Notes (Maya)
- Migrate 18 services to AWS EKS using Terraform (not CDK).
- Budget cap is $180,000.
- VPC & KMS locked to eu-central-1 and us-east-1 with zero public S3.
- Blue/green DMS migration for 4.2TB Postgres under 90s downtime.
- Production cutover scheduled for June 28 before Q3 freight freeze.`,
    savedAudit: {
      alignmentScore: 91,
      summary:
        'Strong alignment across core architecture, budget ($180K), region restrictions, and the June 28 cutover date. One minor observability budget detail was omitted.',
      verifiedPoints: [
        {
          id: 'nc-v-1',
          noteExcerpt: 'Migrate 18 services to AWS EKS using Terraform (not CDK).',
          transcriptEvidence:
            'Move all 18 microservices onto AWS EKS; SREs only maintain Terraform.',
          timestamp: '04:50',
        },
        {
          id: 'nc-v-2',
          noteExcerpt: 'Budget cap is $180,000.',
          transcriptEvidence: 'Within our $180,000 services cap.',
          timestamp: '04:50',
        },
        {
          id: 'nc-v-3',
          noteExcerpt: 'Production cutover scheduled for June 28.',
          transcriptEvidence:
            'Production cutover must happen the weekend of June 28.',
          timestamp: '31:18',
        },
      ],
      missedRequirements: [
        {
          id: 'nc-m-1',
          title: 'May 19 Landing Zone & VPC Sign-Off Milestone',
          clientQuote:
            'We will submit the Terraform Landing Zone and VPC design for sign-off by May 19.',
          timestamp: '11:40',
          impact: 'moderate',
        },
      ],
      misheardConflicts: [],
      auditedAt: '2026-12-04T17:10:00Z',
    },
  },
  {
    id: 'q3-d2c-growth-retainer',
    title: 'Q3 D2C E-Commerce Growth Retainer',
    clientName: 'Lumina Botanics',
    platform: 'Zoom',
    date: '2026-12-02',
    duration: '38 mins',
    durationMinutes: 38,
    participants: [
      { name: 'Claire Moreau', role: 'VP of Marketing (Client)', side: 'client' },
      { name: 'Derek Okafor', role: 'E-Commerce Director (Client)', side: 'client' },
      { name: 'Samira Haddad', role: 'Growth Strategist (Host)', side: 'internal' },
      { name: 'Noah Kim', role: 'CRO Designer', side: 'internal' },
    ],
    status: 'Audit Required',
    sourceEngine: 'deterministic',
    brief: {
      executiveSummary:
        'Lumina Botanics shifted Q3 priorities mid-call away from cold Meta prospecting toward Shopify Plus checkout CRO and Klaviyo post-purchase retention flows. Stakeholders requested hero PDP templates ahead of Prime Day halo traffic while keeping creative production affordable.',
      confirmedRequirements: [
        {
          id: 'lb-req-1',
          title: 'Shopify Plus One-Page Checkout & Bundle Upsell',
          detail:
            'Deploy Checkout Extensibility UI widget offering 15% subscribe-and-save upgrade inside cart & checkout.',
          priority: 'P0',
          owner: 'Noah Kim',
          timestamp: '08:22',
        },
        {
          id: 'lb-req-2',
          title: 'Klaviyo 4-Touch Replenishment & Winback Flows',
          detail:
            'Reallocate 40% of ad retainer hours to build automated 30/45/60-day serum replenishment email + SMS flows.',
          priority: 'P0',
          owner: 'Samira Haddad',
          timestamp: '17:45',
        },
        {
          id: 'lb-req-3',
          title: 'Hero PDP Conversion Templates (Top 6 SKUs)',
          detail:
            'Redesign clinical ingredient comparison modules and mobile sticky ATC bar for top 6 revenue SKUs.',
          priority: 'P1',
          owner: 'Noah Kim',
          timestamp: '24:10',
        },
      ],
      hardConstraints: [
        'Monthly growth retainer remains flat at $18,500/mo—new Klaviyo work must replace Meta creative hours, not add overage.',
        'All FDA/FTC skincare claims on PDP modules require legal sign-off 5 business days before launch.',
      ],
      budgetAndScopeSignals: [
        'Retainer locked at $18,500/month; client rejected incremental $4k creative production add-on.',
        'Mid-call pivot: Meta paid social testing reduced from 12 concepts/mo to 4 concepts/mo.',
      ],
      deadlinesAndOwners: [
        {
          id: 'lb-dl-1',
          milestone: 'PDP Wireframes & Legal Claim Drafts',
          date: 'June 18, 2027',
          owner: 'Noah Kim',
          isHardConstraint: false,
          timestamp: '26:30',
        },
        {
          id: 'lb-dl-2',
          milestone: 'Prime Day Halo Traffic Launch Window',
          date: 'July 6, 2027',
          owner: 'Samira Haddad',
          isHardConstraint: true,
          timestamp: '30:12',
        },
      ],
      ambiguities: [
        {
          id: 'lb-amb-1',
          quote: 'We need to keep creative testing affordable while still refreshing hooks every week.',
          speaker: 'Claire Moreau',
          timestamp: '14:05',
          riskReason:
            'Weekly creative refreshes conflict with reducing Meta ad production to 4 concepts/month unless UGC/modular templates are defined.',
          clarificationQuestion:
            'To refresh hooks weekly within the flat $18.5k retainer, should we produce 1 core UGC shoot/month and cut 4 modular hook variations per week?',
          severity: 'high',
          resolved: false,
        },
        {
          id: 'lb-amb-2',
          quote: 'Make the new PDP feel as clean and premium as Aesop or Glossier.',
          speaker: 'Derek Okafor',
          timestamp: '25:00',
          riskReason:
            'Aesop (minimal editorial) and Glossier (playful social-proof heavy) have opposite UX density and conversion patterns.',
          clarificationQuestion:
            'Should the top 6 PDP templates prioritize Aesop-style minimalist editorial storytelling, or high-density UGC reviews and before/after conversion proof?',
          severity: 'medium',
          resolved: false,
        },
      ],
    },
    catchUp: {
      twoMinuteSummary:
        'Mid-call pivot: Lumina Botanics cut Meta prospecting hours to fund Shopify Plus checkout upsells and Klaviyo retention flows inside their flat $18,500/mo retainer. Top 6 SKU PDP redesigns must clear legal claim review ahead of the July 6 Prime Day halo window.',
      decisionsMade: [
        {
          id: 'lb-dec-1',
          text: 'Shifted 40% of retainer hours from Meta creative to Klaviyo SMS/email retention.',
          timestamp: '17:45',
          speaker: 'Claire Moreau',
        },
        {
          id: 'lb-dec-2',
          text: 'Prioritized top 6 SKUs for PDP redesign ahead of July 6.',
          timestamp: '24:10',
          speaker: 'Derek Okafor',
        },
      ],
      assignedToYou: [
        {
          id: 'lb-asg-1',
          task: 'Audit Klaviyo 30/45/60-day repurchase cohorts & draft flow map',
          owner: 'Samira Haddad',
          due: 'Monday, Dec 14',
          timestamp: '19:10',
        },
        {
          id: 'lb-asg-2',
          task: 'Deliver Shopify Plus checkout upsell + top-6 PDP wireframes',
          owner: 'Noah Kim',
          due: 'June 18, 2027',
          timestamp: '26:30',
        },
      ],
      tensionRiskMoments: [
        {
          id: 'lb-ten-1',
          title: 'Mid-Call Retainer Scope Pivot',
          detail:
            'Derek pushed back on spending more on Meta CPMs, forcing an immediate live reallocation inside the flat $18.5k retainer.',
          timestamp: '15:30',
          speaker: 'Derek Okafor',
        },
      ],
      keyDecisionsTimeline: [
        {
          id: 'lb-tl-1',
          timestamp: '08:22',
          label: 'Shopify Plus Checkout CRO',
          detail: 'Approved 15% subscribe-and-save upsell widget.',
        },
        {
          id: 'lb-tl-2',
          timestamp: '17:45',
          label: '40% Retainer Reallocated',
          detail: 'Shifted focus from Meta ads to Klaviyo retention flows.',
        },
        {
          id: 'lb-tl-3',
          timestamp: '30:12',
          label: 'July 6 Launch Window Locked',
          detail: 'All PDP templates live before Prime Day halo traffic.',
        },
      ],
    },
    transcript: [
      {
        id: 'lb-t-1',
        timestamp: '08:22',
        seconds: 502,
        speaker: 'Derek Okafor',
        role: 'E-Commerce Director',
        text: 'Before we buy more traffic, we need a Shopify Plus Checkout Extensibility widget offering 15% off subscribe-and-save.',
        tag: 'requirement',
      },
      {
        id: 'lb-t-2',
        timestamp: '14:05',
        seconds: 845,
        speaker: 'Claire Moreau',
        role: 'VP of Marketing',
        text: 'We need to keep creative testing affordable while still refreshing hooks every week. Our retainer has to stay flat at $18,500 a month.',
        tag: 'ambiguity',
      },
      {
        id: 'lb-t-3',
        timestamp: '15:30',
        seconds: 930,
        speaker: 'Derek Okafor',
        role: 'E-Commerce Director',
        text: 'Honestly Meta CPMs are brutal right now—I do not want to approve another $4,000 creative add-on.',
        tag: 'budget',
      },
      {
        id: 'lb-t-4',
        timestamp: '17:45',
        seconds: 1065,
        speaker: 'Claire Moreau',
        role: 'VP of Marketing',
        text: 'Okay, let’s move 40% of the Meta ad hours into Klaviyo 30, 45, and 60-day replenishment email and SMS flows.',
        tag: 'decision',
      },
      {
        id: 'lb-t-5',
        timestamp: '19:10',
        seconds: 1150,
        speaker: 'Samira Haddad',
        role: 'Growth Strategist',
        text: 'I will audit the Klaviyo repurchase cohorts and share the flow architecture by Monday.',
      },
      {
        id: 'lb-t-6',
        timestamp: '24:10',
        seconds: 1450,
        speaker: 'Derek Okafor',
        role: 'E-Commerce Director',
        text: 'For the website, let’s redesign hero PDP conversion templates for our top 6 SKUs with a mobile sticky add-to-cart bar.',
        tag: 'requirement',
      },
      {
        id: 'lb-t-7',
        timestamp: '25:00',
        seconds: 1500,
        speaker: 'Derek Okafor',
        role: 'E-Commerce Director',
        text: 'Make the new PDP feel as clean and premium as Aesop or Glossier.',
        tag: 'ambiguity',
      },
      {
        id: 'lb-t-8',
        timestamp: '26:30',
        seconds: 1590,
        speaker: 'Noah Kim',
        role: 'CRO Designer',
        text: 'I will deliver the PDP wireframes and legal claim drafts by June 18 so your team has 5 business days for FDA skincare review.',
        tag: 'deadline',
      },
      {
        id: 'lb-t-9',
        timestamp: '30:12',
        seconds: 1812,
        speaker: 'Samira Haddad',
        role: 'Growth Strategist',
        text: 'That keeps us locked for the July 6 Prime Day halo traffic launch window.',
        tag: 'deadline',
      },
    ],
    sampleTeammateNotes: `Lumina Botanics Q3 Call Notes
- Retainer stays $18,500/mo, no extra $4k creative budget.
- Add Shopify Plus subscribe & save checkout upsell (10% discount).
- Keep full Meta ad production at 12 concepts/month.
- Redesign PDPs for top 6 SKUs before July 15.`,
  },
];

export const SAMPLE_NEW_TRANSCRIPT = `[00:42] Rachel Foster (VP Operations, Helios Health): Thanks for hopping on. We need our HIPAA-compliant patient intake portal live before Q2 clinic onboarding begins.
[03:15] David Park (Engineering Director, Helios Health): Right now intake forms take 14 minutes on mobile. We want the new patient flow to feel effortless and modern, similar to Zocdoc.
[06:08] Rachel Foster: Hard budget cap is $110,000 for Phase 1. We cannot exceed that without board sign-off.
[09:40] David Park: All patient PHI must stay encrypted at rest in AWS us-east-1 with BAA-covered RDS PostgreSQL—no third-party form builders like Typeform.
[13:22] Rachel Foster: We also need Epic EHR FHIR API sync for insurance card verification as a P0 requirement before launch.
[17:50] Alex Rivera (Product Lead): Understood. Can we target May 18 for security penetration testing and June 2 for clinic launch?
[19:05] Rachel Foster: Actually, clinic training starts May 25, so penetration testing must finish by May 11, not May 18.
[22:30] David Park: Also keep multi-language Spanish support in mind as soon as possible after the English launch.`;
