import { Booking, LedgerEntry, Member, SkillOffer, SkillSwapState } from '../types';
import { STARTING_CREDITS } from '../engine/skillswapEngine';

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export function createSeedState(now = Date.now()): SkillSwapState {
  const members: Member[] = [
    {
      id: 'm1',
      name: 'Aarav Mehta',
      tagline: 'CS Junior · Full-Stack & Cloud',
      avatarColor: '#4f46e5',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm2',
      name: 'Riya Kapoor',
      tagline: 'Design Lead · Figma & Illustration',
      avatarColor: '#db2777',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm3',
      name: 'Kabir Nair',
      tagline: 'Algorithms & Acoustic Guitar',
      avatarColor: '#0d9488',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm4',
      name: 'Maya Lin',
      tagline: 'Data Science & Mandarin Tutor',
      avatarColor: '#d97706',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm5',
      name: 'Liam Vance',
      tagline: 'Audio Mixing & Chess Strategy',
      avatarColor: '#7c3aed',
      startingCredits: STARTING_CREDITS,
    },
  ];

  // Helper to build slots cleanly
  const makeSlot = (
    offerId: string,
    index: number,
    offsetMs: number,
    durationMin: 30 | 60,
    bookedByBookingId: string | null = null,
  ) => {
    const startTime = now + offsetMs;
    return {
      id: `${offerId}-slot-${index}`,
      startTime,
      endTime: startTime + durationMin * MIN,
      bookedByBookingId,
    };
  };

  const offers: SkillOffer[] = [
    {
      id: 'offer-1',
      title: 'React & TypeScript State Architecture',
      description:
        'Clean component patterns, custom hooks, and predictable state modeling for real web apps.',
      mentorId: 'm1',
      category: 'Coding & Tech',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      slots: [
        makeSlot('offer-1', 1, 1 * HOUR, 60),
        makeSlot('offer-1', 2, 5 * HOUR, 60),
        makeSlot('offer-1', 3, 1 * DAY + 3 * HOUR, 60),
        makeSlot('offer-1', 4, 3 * DAY + 2 * HOUR, 60),
      ],
      ratings: [
        { bookingId: 'BK-901', learnerId: 'm2', score: 5, createdAt: now - 4 * DAY },
        { bookingId: 'BK-902', learnerId: 'm4', score: 5, createdAt: now - 2 * DAY },
      ],
      createdAt: now - 5 * DAY,
    },
    {
      id: 'offer-2',
      title: 'Figma Auto-Layout & Design Systems',
      description:
        'Build reusable UI kits, responsive frames, and developer-ready tokens in Figma.',
      mentorId: 'm2',
      category: 'Design & Creative',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slots: [
        makeSlot('offer-2', 1, 1 * HOUR, 60),
        makeSlot('offer-2', 2, 5 * HOUR, 60),
        makeSlot('offer-2', 3, 2 * DAY + 4 * HOUR, 60),
      ],
      ratings: [
        { bookingId: 'BK-903', learnerId: 'm1', score: 5, createdAt: now - 3 * DAY },
        { bookingId: 'BK-904', learnerId: 'm3', score: 4, createdAt: now - 2 * DAY },
      ],
      createdAt: now - 5 * DAY,
    },
    {
      id: 'offer-3',
      title: 'Dynamic Programming & Graph Intuition',
      description:
        'Break down recursion, memoization, and BFS/DFS interview problems step by step.',
      mentorId: 'm3',
      category: 'Coding & Tech',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      slots: [
        // Past-started active booking so Kabir (m3) can mark it Completed immediately!
        makeSlot('offer-3', 1, -30 * MIN, 60, 'BK-1001'),
        // Future booked slot so Kabir can test "cannot complete before start time"
        makeSlot('offer-3', 2, 4 * HOUR, 60, 'BK-1002'),
        makeSlot('offer-3', 3, 1 * DAY + 6 * HOUR, 60),
        makeSlot('offer-3', 4, 4 * DAY + 2 * HOUR, 60),
      ],
      ratings: [{ bookingId: 'BK-905', learnerId: 'm5', score: 5, createdAt: now - 3 * DAY }],
      createdAt: now - 6 * DAY,
    },
    {
      id: 'offer-4',
      title: 'Acoustic Guitar Fingerpicking Basics',
      description:
        'Learn Travis picking, clean chord transitions, and rhythm control in 30 minutes.',
      mentorId: 'm3',
      category: 'Music & Audio',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slots: [
        makeSlot('offer-4', 1, 1 * HOUR + 15 * MIN, 30),
        makeSlot('offer-4', 2, 6 * HOUR, 30),
        makeSlot('offer-4', 3, 2 * DAY + 1 * HOUR, 30),
      ],
      ratings: [{ bookingId: 'BK-906', learnerId: 'm2', score: 4, createdAt: now - 1 * DAY }],
      createdAt: now - 4 * DAY,
    },
    {
      id: 'offer-5',
      title: 'Python Pandas & Data Cleaning Sprint',
      description:
        'Transform messy CSVs, handle missing values, and build fast summary pipelines.',
      mentorId: 'm4',
      category: 'Coding & Tech',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slots: [
        makeSlot('offer-5', 1, 1 * HOUR, 60),
        makeSlot('offer-5', 2, 5 * HOUR, 60),
        makeSlot('offer-5', 3, 1 * DAY + 5 * HOUR, 60, 'BK-1003'),
        makeSlot('offer-5', 4, 3 * DAY + 5 * HOUR, 60),
      ],
      ratings: [
        { bookingId: 'BK-907', learnerId: 'm1', score: 5, createdAt: now - 2 * DAY },
        { bookingId: 'BK-908', learnerId: 'm5', score: 4, createdAt: now - 1 * DAY },
      ],
      createdAt: now - 5 * DAY,
    },
    {
      id: 'offer-6',
      title: 'Conversational Mandarin Tones & Daily Phrases',
      description:
        'Practice 4-tone pronunciation, greetings, and ordering food with live feedback.',
      mentorId: 'm4',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      slots: [
        makeSlot('offer-6', 1, 8 * HOUR, 30, 'BK-1004'),
        makeSlot('offer-6', 2, 1 * DAY + 2 * HOUR, 30),
        makeSlot('offer-6', 3, 4 * DAY + 3 * HOUR, 30),
      ],
      ratings: [{ bookingId: 'BK-909', learnerId: 'm3', score: 5, createdAt: now - 2 * DAY }],
      createdAt: now - 4 * DAY,
    },
    {
      id: 'offer-7',
      title: 'Vocal Mixing & EQ Fundamentals',
      description:
        'Balance compression, de-essing, and reverb for crisp podcast and track vocals.',
      mentorId: 'm5',
      category: 'Music & Audio',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      slots: [
        makeSlot('offer-7', 1, 3 * HOUR, 60),
        makeSlot('offer-7', 2, 2 * DAY + 6 * HOUR, 60),
        makeSlot('offer-7', 3, 5 * DAY + 2 * HOUR, 60),
      ],
      ratings: [{ bookingId: 'BK-910', learnerId: 'm4', score: 4, createdAt: now - 3 * DAY }],
      createdAt: now - 4 * DAY,
    },
    {
      id: 'offer-8',
      title: 'Chess Endgame Tactics & Pawn Structures',
      description:
        'Convert winning endgames and spot opposition, zugzwang, and key squares.',
      mentorId: 'm5',
      category: 'Academics & Math',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      slots: [
        makeSlot('offer-8', 1, 5 * HOUR, 30),
        makeSlot('offer-8', 2, 1 * DAY + 7 * HOUR, 30),
        makeSlot('offer-8', 3, 3 * DAY + 4 * HOUR, 30),
      ],
      ratings: [{ bookingId: 'BK-911', learnerId: 'm1', score: 5, createdAt: now - 1 * DAY }],
      createdAt: now - 3 * DAY,
    },
    {
      id: 'offer-9',
      title: 'Git Workflows, Rebasing & Merge Recovery',
      description:
        'Master interactive rebase, cherry-pick, and resolving complex branch conflicts.',
      mentorId: 'm1',
      category: 'Coding & Tech',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      slots: [
        makeSlot('offer-9', 1, 10 * HOUR, 30, 'BK-1005'),
        makeSlot('offer-9', 2, 2 * DAY + 3 * HOUR, 30),
        makeSlot('offer-9', 3, 5 * DAY + 1 * HOUR, 30),
      ],
      ratings: [{ bookingId: 'BK-912', learnerId: 'm3', score: 4, createdAt: now - 2 * DAY }],
      createdAt: now - 3 * DAY,
    },
    {
      id: 'offer-10',
      title: 'Resume Storytelling & Mock Tech Screening',
      description:
        'Tighten bullet points with measurable impact and rehearse a 20-minute screen.',
      mentorId: 'm2',
      category: 'Career & Productivity',
      level: 'Intermediate',
      duration: 30,
      creditCost: 1,
      slots: [
        makeSlot('offer-10', 1, 14 * HOUR, 30, 'BK-1006'),
        makeSlot('offer-10', 2, 3 * DAY + 1 * HOUR, 30),
        makeSlot('offer-10', 3, 6 * DAY + 2 * HOUR, 30),
      ],
      ratings: [{ bookingId: 'BK-913', learnerId: 'm4', score: 5, createdAt: now - 1 * DAY }],
      createdAt: now - 3 * DAY,
    },
    {
      id: 'offer-11',
      title: 'Linear Algebra Visualized for ML',
      description:
        'Understand eigenvalues, SVD, and matrix projections without drowning in proofs.',
      mentorId: 'm4',
      category: 'Academics & Math',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      slots: [
        makeSlot('offer-11', 1, 7 * HOUR, 60),
        makeSlot('offer-11', 2, 2 * DAY + 8 * HOUR, 60),
        makeSlot('offer-11', 3, 5 * DAY + 4 * HOUR, 60),
      ],
      ratings: [],
      createdAt: now - 2 * DAY,
    },
    {
      id: 'offer-12',
      title: 'Procreate Digital Portrait Lighting',
      description:
        'Warm/cool rim lighting, skin tone palettes, and brush layering techniques.',
      mentorId: 'm2',
      category: 'Design & Creative',
      level: 'Advanced',
      duration: 60,
      creditCost: 3,
      // Intentionally Fully Booked (no open future slots)
      slots: [
        makeSlot('offer-12', 1, 2 * DAY + 2 * HOUR, 60, 'BK-1007'),
        makeSlot('offer-12', 2, -2 * DAY, 60, 'BK-1008'),
      ],
      ratings: [{ bookingId: 'BK-1008', learnerId: 'm1', score: 5, createdAt: now - 1 * DAY }],
      createdAt: now - 6 * DAY,
    },
    {
      id: 'offer-13',
      title: 'Spanish Travel & Cafe Conversation',
      description:
        'Build confidence speaking present and past tense in everyday travel scenarios.',
      mentorId: 'm3',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slots: [
        makeSlot('offer-13', 1, 1 * HOUR + 20 * MIN, 30),
        makeSlot('offer-13', 2, 5 * HOUR + 30 * MIN, 30),
        makeSlot('offer-13', 3, 4 * DAY + 5 * HOUR, 30),
      ],
      ratings: [{ bookingId: 'BK-914', learnerId: 'm2', score: 4, createdAt: now - 2 * DAY }],
      createdAt: now - 3 * DAY,
    },
    {
      id: 'offer-14',
      title: 'Notion Second Brain & Study Planner',
      description:
        'Set up linked databases for coursework, deadlines, and spaced-repetition notes.',
      mentorId: 'm5',
      category: 'Career & Productivity',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      slots: [
        makeSlot('offer-14', 1, 9 * HOUR, 30),
        makeSlot('offer-14', 2, 2 * DAY + 5 * HOUR, 30),
        makeSlot('offer-14', 3, 6 * DAY + 1 * HOUR, 30),
      ],
      ratings: [{ bookingId: 'BK-915', learnerId: 'm4', score: 5, createdAt: now - 1 * DAY }],
      createdAt: now - 2 * DAY,
    },
  ];

  const bookings: Booking[] = [
    // Maya (m4) booked Kabir (m3)'s offer-3 slot that started 30 min ago -> Kabir can mark Completed!
    {
      id: 'BK-1001',
      offerId: 'offer-3',
      slotId: 'offer-3-slot-1',
      learnerId: 'm4',
      mentorId: 'm3',
      skillTitle: 'Dynamic Programming & Graph Intuition',
      creditCost: 5,
      startTime: now - 30 * MIN,
      endTime: now + 30 * MIN,
      status: 'Booked',
      createdAt: now - 1 * DAY,
    },
    // Maya (m4) also has a Completed unrated session? Let's make BK-1009 a Completed unrated session for Maya!
    // Wait: let's keep Riya (m2) at 4 credits: 10 - 3 (offer-5) - 3 (offer-12) = 4 credits!
    {
      id: 'BK-1002',
      offerId: 'offer-3',
      slotId: 'offer-3-slot-2',
      learnerId: 'm4',
      mentorId: 'm3',
      skillTitle: 'Dynamic Programming & Graph Intuition',
      creditCost: 5,
      startTime: now + 4 * HOUR,
      endTime: now + 5 * HOUR,
      status: 'Booked',
      createdAt: now - 12 * HOUR,
    },
    {
      id: 'BK-1003',
      offerId: 'offer-5',
      slotId: 'offer-5-slot-3',
      learnerId: 'm2',
      mentorId: 'm4',
      skillTitle: 'Python Pandas & Data Cleaning Sprint',
      creditCost: 3,
      startTime: now + 1 * DAY + 5 * HOUR,
      endTime: now + 1 * DAY + 6 * HOUR,
      status: 'Booked',
      createdAt: now - 10 * HOUR,
    },
    // Liam (m5) holds 3 active bookings (1 + 1 + 1 = 3 credits spent -> 7 credits left)
    {
      id: 'BK-1004',
      offerId: 'offer-6',
      slotId: 'offer-6-slot-1',
      learnerId: 'm5',
      mentorId: 'm4',
      skillTitle: 'Conversational Mandarin Tones & Daily Phrases',
      creditCost: 1,
      startTime: now + 8 * HOUR,
      endTime: now + 8 * HOUR + 30 * MIN,
      status: 'Booked',
      createdAt: now - 8 * HOUR,
    },
    {
      id: 'BK-1005',
      offerId: 'offer-9',
      slotId: 'offer-9-slot-1',
      learnerId: 'm5',
      mentorId: 'm1',
      skillTitle: 'Git Workflows, Rebasing & Merge Recovery',
      creditCost: 1,
      startTime: now + 10 * HOUR,
      endTime: now + 10 * HOUR + 30 * MIN,
      status: 'Booked',
      createdAt: now - 7 * HOUR,
    },
    {
      id: 'BK-1006',
      offerId: 'offer-10',
      slotId: 'offer-10-slot-1',
      learnerId: 'm5',
      mentorId: 'm2',
      skillTitle: 'Resume Storytelling & Mock Tech Screening',
      creditCost: 1,
      startTime: now + 14 * HOUR,
      endTime: now + 14 * HOUR + 30 * MIN,
      status: 'Booked',
      createdAt: now - 6 * HOUR,
    },
    // Kabir (m3) books Procreate (offer-12, cost 3) -> offer-12 is Fully Booked!
    {
      id: 'BK-1007',
      offerId: 'offer-12',
      slotId: 'offer-12-slot-1',
      learnerId: 'm3',
      mentorId: 'm2',
      skillTitle: 'Procreate Digital Portrait Lighting',
      creditCost: 3,
      startTime: now + 2 * DAY + 2 * HOUR,
      endTime: now + 2 * DAY + 3 * HOUR,
      status: 'Booked',
      createdAt: now - 5 * HOUR,
    },
  ];

  // Add a second 3-credit booking for Riya (m2) on offer-11? Let's add a slot on offer-14? No, let's add slot-5 on offer-1 for m2 (cost 3) -> Riya has 4 credits!
  offers[0].slots.push(makeSlot('offer-1', 5, 4 * DAY + 4 * HOUR, 60, 'BK-1009'));
  bookings.push({
    id: 'BK-1009',
    offerId: 'offer-1',
    slotId: 'offer-1-slot-5',
    learnerId: 'm2',
    mentorId: 'm1',
    skillTitle: 'React & TypeScript State Architecture',
    creditCost: 3,
    startTime: now + 4 * DAY + 4 * HOUR,
    endTime: now + 4 * DAY + 5 * HOUR,
    status: 'Booked',
    createdAt: now - 4 * HOUR,
  });

  // Also add a Completed (unrated) session for Maya (m4) on offer-14? Wait: Maya already spent 5 + 5 = 10 credits on BK-1001 & BK-1002!
  // Let's make BK-1002 belong to Kabir (m3) or keep Maya with 10 - 5 - 1 = 4? No, Maya needs 5 credits if she wants to book, OR she has 10 - 5 = 5 credits (only BK-1001) + 1 Completed unrated session?
  // Wait: if Maya had a Completed session with Kabir (m3) on offer-4 (cost 2) in the past, then Maya spent 5 (BK-1001) + 2 (BK-1010) = 7 credits (3 left), and Kabir earned +2 credits (10 - 3 (BK-1007) + 2 (BK-1010) = 9 credits)!
  // Let's also keep BK-1002 on offer-3 (booked by Liam? No, Liam already has 3 bookings; booked by Riya? No, Riya has 4 credits). Who can book BK-1002 (cost 5)?
  // Actually, Kabir (m3) only needs 1 future Booked session on his offer-4 (say by Maya or anyone) to test "cannot complete before start time", OR Maya (m4) can have BK-1001 (5 credits) and BK-1002 (5 credits) AND we give Maya an unrated completed session? No, if she has 10 starting credits she can't spend 12!
  // Simple: make BK-1002 on offer-4 (cost 2, future, learner m4) instead of offer-3 (cost 5)! Then Maya (m4) spent 5 (BK-1001) + 2 (BK-1002) = 7 credits (3 credits left), AND Kabir (m3) has:
  //   - BK-1001 (past-started, Booked -> ready to Mark Completed!)
  //   - BK-1002 (future, Booked -> tests cannot Mark Completed before start time!)
  // And for an unrated Completed session, Aarav (m1) or Maya (m4) can easily complete BK-1001 and then Maya rates BK-1001! That follows the exact flow in Section 5 of the PDF ("Step 5: Teach and complete -> Step 6: Review").

  // Update BK-1002 to be on offer-4 (slot-4, +6h, cost 2)
  offers[2].slots[1].bookedByBookingId = null; // free offer-3-slot-2
  offers[3].slots.push(makeSlot('offer-4', 4, 8 * HOUR, 30, 'BK-1002'));
  bookings[1] = {
    id: 'BK-1002',
    offerId: 'offer-4',
    slotId: 'offer-4-slot-4',
    learnerId: 'm4',
    mentorId: 'm3',
    skillTitle: 'Acoustic Guitar Fingerpicking Basics',
    creditCost: 2,
    startTime: now + 8 * HOUR,
    endTime: now + 8 * HOUR + 30 * MIN,
    status: 'Booked',
    createdAt: now - 12 * HOUR,
  };

  // Build exact matching ledger entries for every booking above!
  const ledger: LedgerEntry[] = bookings.map((b, index) => ({
    id: `TX-${101 + index}`,
    memberId: b.learnerId,
    type: 'booking',
    amount: -b.creditCost,
    createdAt: b.createdAt,
    bookingId: b.id,
    skillTitle: b.skillTitle,
    note: `Booked session with ${members.find((m) => m.id === b.mentorId)?.name ?? 'Mentor'}`,
  }));

  return {
    members,
    offers,
    bookings,
    ledger,
    activeMemberId: 'm1', // Aarav Mehta: 10 credits, 0 active bookings
    nextBookingNumber: 1010,
    nextOfferNumber: 15,
    nextLedgerNumber: 101 + bookings.length,
  };
}
