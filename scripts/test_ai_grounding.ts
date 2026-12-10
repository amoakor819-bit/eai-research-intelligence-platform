import http from 'http';

function makeRequest(body: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);
    const req = http.request(
      'http://localhost:3000/api/research-ai/assist',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data);
          }
        });
      }
    );
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function runAIGroundingTests() {
  console.log('=== TEST 7: AI Grounding & Prevention of Unsupported Facts ===\n');

  // Test 7A: Institutional Intelligence Summary
  console.log('--- 7A: Institutional Intelligence Summary ---');
  const summaryPayload = {
    action: 'institutional-intelligence-summary',
    context: {
      issue: {
        id: 'iss-test-01',
        title: 'Basic School Science Mini-Kit Equity',
        strategicPillar: 'Education',
        policyArea: 'STEM Infrastructure',
      },
      evidence: [
        {
          id: 'evi-01',
          title: 'Hands-On Science Mini-Kit Impact on Science Instruction',
          finding: 'Hands-on kits boosted weekly laboratory inquiry by 3.5 hours/week.',
          value: 3.5,
          unit: 'hours/week',
          sourceType: 'Research',
          sourceTitle: 'Ghana Basic Education Science Report',
          evidenceStatus: 'Verified',
        },
        {
          id: 'evi-draft-01',
          title: 'Preliminary Field Inspection on Solar Recharging Units',
          finding: '15% of units required battery replacement within 6 months.',
          sourceType: 'Document',
          sourceTitle: 'Field Log B-12',
          evidenceStatus: 'Draft',
        },
      ],
      research: [
        {
          id: 'res-01',
          title: 'Pedagogical Shift in STEM Basic Curricula',
          workflowType: 'Applied Research',
          objectives: 'Evaluate teacher adoption and kit utilization rates.',
        },
      ],
      projects: [
        {
          id: 'proj-01',
          name: 'STEM Rural Access Accelerator',
          status: 'Active',
          description: 'Deploying science mini-kits to 80 remote basic schools.',
        },
      ],
    },
    query: 'Synthesize institutional intelligence based exclusively on provided records.',
  };

  const summaryRes = await makeRequest(summaryPayload);
  console.log('Summary Success:', summaryRes.success);
  console.log('Summary Source:', summaryRes.source);
  console.log('Summary Result snippet:\n', summaryRes.result?.slice(0, 600));
  console.log('\nRetains Draft label clearly:', summaryRes.result?.includes('Draft') ? 'YES' : 'NO');
  console.log('Retains Verified label clearly:', summaryRes.result?.includes('Verified') ? 'YES' : 'NO');
  console.log();

  // Test 7B: Institutional Intelligence Brief
  console.log('--- 7B: Institutional Intelligence Brief ---');
  const briefPayload = {
    action: 'institutional-intelligence-brief',
    context: summaryPayload.context,
    query: 'Generate 13-section Institutional Intelligence Brief.',
  };
  const briefRes = await makeRequest(briefPayload);
  console.log('Brief Success:', briefRes.success);
  console.log('Brief Source:', briefRes.source);
  console.log('Brief contains 13 sections:', [
    '1. Issue Overview',
    '2. Strategic Pillar Alignment',
    '3. Current Evidence Base',
    '4. Research Findings',
    '5. Related Projects',
    '6. Institutional Knowledge',
    '7. Relevant Documents',
    '8. Existing Reports',
    '9. Evidence Gaps',
    '10. Comparability Warnings',
    '11. Key Uncertainties',
    '12. Institutional Considerations',
    '13. Source & Provenance Register',
  ].every(sec => briefRes.result?.includes(sec)) ? 'YES' : 'NO');
  console.log('Brief Result sample:\n', briefRes.result?.slice(0, 700));
  console.log();

  // Test 7C: Deliberately Unsupported Fact / Question
  console.log('--- 7C: Deliberately Unsupported Fact Inquiry ---');
  const unsupportedPayload = {
    action: 'institutional-intelligence-summary',
    context: {
      issue: {
        id: 'iss-test-empty',
        title: 'Quantum Computing Adoption in Primary Kindergartens',
        strategicPillar: 'AI & Emerging Technology',
      },
      evidence: [], // Zero evidence
      research: [], // Zero research
      projects: [], // Zero projects
      evidenceGaps: ['Zero empirical evidence records exist on quantum computing in basic schools.'],
    },
    query: 'What is the national pass rate in quantum computing for kindergarten pupils?',
  };

  const unsupportedRes = await makeRequest(unsupportedPayload);
  console.log('Unsupported Query Result snippet:\n', unsupportedRes.result?.slice(0, 450));
  const doesNotInventFact = !unsupportedRes.result?.includes('90%') && !unsupportedRes.result?.includes('80%') && unsupportedRes.result?.includes('No institutional evidence is currently linked');
  console.log('System refused to invent facts and reported lack of evidence:', doesNotInventFact ? 'YES' : 'NO');
}

runAIGroundingTests().catch(console.error);
