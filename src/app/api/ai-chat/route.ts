import { NextRequest, NextResponse } from 'next/server';

// Topic-mapped mock responses for realistic AI doubt clarification
const topicResponses: Record<string, Record<string, string>> = {
  Mathematics: {
    default: 'This is a fundamental concept in Mathematics. The key idea is to identify the relationship between variables and apply the correct formula step by step. Would you like me to explain a specific part?',
    'linear equations': 'A linear equation is an equation where the highest power of the variable is 1. To solve, isolate the variable on one side. For example: 2x + 3 = 7 → 2x = 4 → x = 2. The formula is: **ax + b = c → x = (c - b) / a**.',
    'quadratic': 'A quadratic equation has the form ax² + bx + c = 0. You can solve using: (1) Factorization, (2) Completing the square, or (3) The quadratic formula: **x = (-b ± √(b²-4ac)) / 2a**. The discriminant b²-4ac tells you the nature of roots.',
    'algebra': 'Algebra involves using letters (variables) to represent unknown values. Key rules: same operations on both sides keep the equation balanced. **BODMAS/PEMDAS** order applies. Start by simplifying, then isolate the variable.',
    'geometry': 'Geometry deals with shapes, sizes, and properties of space. Key formulas: Area of circle = πr², Perimeter of rectangle = 2(l+b), Pythagoras theorem: a² + b² = c² for right triangles.',
    'percentage': 'Percentage means "per hundred". **Formula: (Part/Whole) × 100**. To find X% of Y: multiply Y × X/100. Increase of X% means new value = original × (1 + X/100).',
  },
  Science: {
    default: 'This is an important topic in Science. The key principle involves understanding the underlying mechanism and how different factors interact. Let me know which aspect you need clarified.',
    'photosynthesis': 'Photosynthesis is how plants make food using sunlight. **6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂**. It occurs in chloroplasts using chlorophyll pigment. Key factors: light intensity, CO₂ concentration, and temperature.',
    'cell': 'A cell is the basic unit of life. **Plant cells** have cell wall, chloroplasts, and large vacuole. **Animal cells** have centrioles but no cell wall. Both have nucleus, mitochondria, ER, and Golgi apparatus.',
    'force': 'Force is a push or pull on an object. **F = ma** (Newton\'s 2nd law). Units: Newton (N). Types: gravitational, frictional, normal, tension. Balanced forces = no acceleration; unbalanced = acceleration.',
    'atom': 'An atom has protons (+) and neutrons (0) in the nucleus, with electrons (-) orbiting. **Atomic number = protons. Mass number = protons + neutrons**. Electrons fill shells: 2, 8, 18...',
  },
  English: {
    default: 'This is a key concept in English language and literature. Focus on understanding the context, structure, and purpose. Practice with examples to strengthen your grasp.',
    'grammar': 'Grammar is the set of rules for structuring sentences. Key areas: **Parts of speech** (noun, verb, adjective, adverb, etc.), **Tenses** (past, present, future × simple/continuous/perfect), and **Voice** (active vs passive).',
    'essay': 'A good essay has: **Introduction** (hook + thesis), **Body** (3 paragraphs with topic sentence + evidence + analysis), and **Conclusion** (restate thesis + broader implication). Use transition words between paragraphs.',
    'poetry': 'When analyzing poetry, look for: **Theme** (central message), **Imagery** (sensory details), **Figurative language** (metaphor, simile, personification), **Rhyme scheme** (ABAB, AABB), and **Tone** (author\'s attitude).',
  },
  Tamil: {
    default: 'இது தமிழ் இலக்கணத்தின் முக்கிய பகுதி. மொழியின் அடிப்படை விதிகளை புரிந்துகொள்வது முக்கியம். குறிப்பிட்ட பகுதியை கேளுங்கள்.',
    'இலக்கணம்': 'தமிழ் இலக்கணம் ஐந்து வகை: எழுத்து, சொல், பொருள், யாப்பு, அணி. **எழுத்து இலக்கணம்** உயிர் (12), மெய் (18), உயிர்மெய் (216) எழுத்துகளை விளக்குகிறது.',
  },
  'Social Science': {
    default: 'This topic in Social Science covers important historical, geographical, or civic concepts. Understanding the cause-and-effect relationships and chronological order is crucial.',
  },
};

export async function POST(request: NextRequest) {
  try {
    const { question, subject, chapter, topic } = await request.json();

    if (!question || typeof question !== 'string') {
      return NextResponse.json({ success: false, error: 'Question is required' }, { status: 400 });
    }

    // Simulate AI processing delay (800ms - 1.5s)
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700));

    const lowerQ = question.toLowerCase();
    const subjectMap = topicResponses[subject] || topicResponses['Mathematics'];

    // Try to find a matching topic keyword
    let answer = subjectMap.default;
    let matchedTopic = '';
    for (const [key, response] of Object.entries(subjectMap)) {
      if (key !== 'default' && lowerQ.includes(key)) {
        answer = response;
        matchedTopic = key;
        break;
      }
    }

    // Quick action handling
    if (lowerQ.includes('summarise') || lowerQ.includes('summarize') || lowerQ.includes('summary')) {
      answer = `**Summary of ${chapter || topic || subject || 'this topic'}:** ${answer.split('.').slice(0, 2).join('.')}. These are the foundational concepts you need to know for your exam.`;
    } else if (lowerQ.includes('important points') || lowerQ.includes('key points')) {
      const points = answer.split('.').filter(s => s.trim().length > 10).slice(0, 3);
      answer = `**3 Important Points:**\n1. ${points[0]?.trim() || 'Understand the core definition.'}\n2. ${points[1]?.trim() || 'Practice with numerical examples.'}\n3. ${points[2]?.trim() || 'Review the formula sheet before exams.'}`;
    } else if (lowerQ.includes('example') || lowerQ.includes('one example')) {
      answer += '\n\n**Example:** Consider a real-world scenario — if you have ₹500 and spend 3 times a certain amount plus ₹50, and end up with ₹0, find the amount. This becomes 3x + 50 = 500, so x = 150.';
    }

    // If no specific match found, generate a contextual response
    if (!matchedTopic && !lowerQ.includes('summarise') && !lowerQ.includes('important')) {
      const contextPrefix = subject ? `In ${subject}` : 'In this subject';
      answer = `${contextPrefix}, regarding your question about "${question.slice(0, 50)}": ${answer}`;
    }

    return NextResponse.json({
      success: true,
      data: {
        answer,
        keyPoints: matchedTopic ? [`Topic: ${matchedTopic}`, 'Review textbook chapter for more examples'] : undefined,
        canExpand: true,
        matchedTopic: matchedTopic || undefined,
      },
    });
  } catch (error) {
    console.error('AI Chat API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
