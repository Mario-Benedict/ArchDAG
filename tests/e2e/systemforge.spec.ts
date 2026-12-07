import { expect, test } from '@playwright/test';

test.describe('ArchDAG Bright Studio, Draggable Real Shapes, All-Tier Failures & Interactive Deep-Dive E2E', () => {
  test('verifies ArchDAG branding, Track Panel, draggable shapes, Trigger Failure across Bad/Basic/Good/Optimal, Interactive Deep-Dive Walkthrough, Macro DAG, and zero console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Load ArchDAG bright warm Hub + Left Track Panel
    await page.goto('/');
    await expect(page.getByText('ArchDAG').first()).toBeVisible();
    await expect(page.getByTestId('track-sidebar-panel')).toBeVisible();
    await expect(page.getByTestId('curriculum-hub-view')).toBeVisible();

    // 2. Open dedicated Software Engineering Track view from Left Panel
    await page.getByTestId('sidebar-track-swe').click();
    await expect(page.getByTestId('track-detail-view-swe')).toBeVisible();

    // 3. Open a lesson and verify real component shapes (Database cylinder & Cache chip)
    await page.getByTestId('track-lesson-card-swe-cache-1').click();
    await expect(page.getByTestId('lesson-workspace')).toBeVisible({
      timeout: 10000,
    });
    const dbNode = page.locator('[data-shape="database"]').first();
    await expect(dbNode).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-shape="cache"]').first()).toBeVisible();

    // 3b. Click a diagram component shape and verify the rich Component Detail Popup opens
    await dbNode.click();
    await expect(page.getByTestId('node-detail-popup')).toBeVisible({
      timeout: 5000,
    });
    await expect(
      page.getByTestId('node-detail-popup').getByText(/What this piece does/i),
    ).toBeVisible();
    // Hop to a connected neighbor chip inside the popup
    const neighborBtn = page
      .getByTestId('node-detail-popup')
      .locator('[data-testid^="node-popup-neighbor-"]')
      .first();
    if (await neighborBtn.isVisible()) {
      await neighborBtn.click();
      await expect(page.getByTestId('node-detail-popup')).toBeVisible();
    }
    await page.getByTestId('node-popup-close-btn').click();
    await expect(page.getByTestId('node-detail-popup')).toHaveCount(0);

    // 4. Verify diagram shapes are directly DRAGGABLE (without enabling Sandbox Mode!)
    const beforeBox = await dbNode.boundingBox();
    expect(beforeBox).not.toBeNull();
    if (beforeBox) {
      await page.mouse.move(
        beforeBox.x + beforeBox.width / 2,
        beforeBox.y + beforeBox.height / 2,
      );
      await page.mouse.down();
      await page.mouse.move(
        beforeBox.x + beforeBox.width / 2 + 70,
        beforeBox.y + beforeBox.height / 2 + 40,
        { steps: 8 },
      );
      await page.mouse.up();
    }
    await expect(page.getByTestId('canvas-reset-positions-btn')).toBeVisible({
      timeout: 5000,
    });
    await page.getByTestId('canvas-reset-positions-btn').click();

    // 5. Step-by-step animated simulation
    await page.getByTestId('sim-play-btn').click();
    await expect(
      page.getByTestId('simulation-transport-bar').getByText(/Step [1-9] \//),
    ).toBeVisible({ timeout: 5000 });
    await page.getByTestId('sim-play-btn').click(); // pause
    await page.getByTestId('sim-continue-step-btn').click();
    await expect(page.locator('.sf-node-active').first()).toBeVisible();

    // 6. Trigger Failure across ALL 4 Maturity Tiers (Bad, Basic, Good, Optimal)
    await page.getByTestId('sim-failure-btn').click();

    await page.getByTestId('transport-tier-bad').click();
    await expect(page.getByTestId('tier-failure-status-pill')).toContainText(
      /Full Outage/i,
    );
    await expect(page.locator('.sf-node-broken').first()).toBeVisible();

    await page.getByTestId('transport-tier-basic').click();
    await expect(page.getByTestId('tier-failure-status-pill')).toContainText(
      /Major Degradation/i,
    );
    await expect(page.locator('.sf-node-broken').first()).toBeVisible();

    await page.getByTestId('transport-tier-good').click();
    await expect(page.getByTestId('tier-failure-status-pill')).toContainText(
      /Contained Incident/i,
    );
    await expect(page.locator('.sf-node-broken').first()).toBeVisible();

    await page.getByTestId('transport-tier-optimal').click();
    await expect(page.getByTestId('tier-failure-status-pill')).toContainText(
      /Auto-Failover Active/i,
    );
    await expect(page.locator('.sf-node-broken').first()).toBeVisible();
    await expect(
      page.locator('[data-testid^="system-node-failover-"]').first(),
    ).toBeVisible();

    // Recover from failure
    await page.getByTestId('sim-failure-btn').click();
    await expect(page.locator('.sf-node-broken')).toHaveCount(0);

    // 7. Test Interactive Deep-Dive Walkthrough Simulator right after continuing steps
    await page.getByTestId('continue-to-deep-dive-btn').click();
    await expect(page.getByTestId('deep-dive-simulator')).toBeVisible();
    await page.getByTestId('deep-dive-chapter-1').click();
    await page.getByTestId('deep-dive-chapter-2').click();
    await page.getByTestId('deep-dive-chapter-3').click();
    await expect(page.getByTestId('lesson-failure-deep-dive')).toBeVisible();
    await page.getByTestId('failure-tier-switch-bad').click();

    // Also test switching Deep-Dive to Read Full Guide mode
    await page.getByTestId('deep-dive-mode-read').click();
    await expect(page.getByTestId('deep-dive-full-read')).toBeVisible();
    await page.getByTestId('deep-dive-mode-sim').click();

    // 8. Switch all 4 Maturity Tiers in Section 03 + check Section 04
    const systemNodes = page.locator('[data-testid^="system-node-"]');
    await page.getByTestId('tier-btn-bad').click();
    await page.getByTestId('tier-btn-basic').click();
    await page.getByTestId('tier-btn-good').click();
    await page.getByTestId('tier-btn-optimal').click();
    await expect(systemNodes.first()).toBeVisible();

    await expect(
      page.getByTestId('lesson-section-decisions').getByText(/When to Use/i).first(),
    ).toBeVisible();

    // 9. Toggle Sandbox Edit & Share and add a custom Database cylinder shape
    await page.getByTestId('sim-sandbox-btn').click();
    await expect(page.getByTestId('sandbox-creator-panel')).toBeVisible();
    const beforeSandboxCount = await systemNodes.count();
    await page.getByTestId('sandbox-node-label-input').fill('Read Replica DB');
    await page.getByTestId('sandbox-node-category-select').selectOption('database');
    await page.getByTestId('sandbox-add-node-btn').click();
    await expect(systemNodes).toHaveCount(beforeSandboxCount + 1);

    // 10. Open Full Architecture Map (Macro DAG), filter, zoom into Pillar Sub-Tree, and Cmd+K Capstone
    await page.getByTestId('sidebar-nav-map').click();
    await expect(page.getByTestId('track-filter-cloud')).toBeVisible({
      timeout: 10000,
    });
    await page.getByTestId('track-filter-cloud').click();
    const obsPillarNode = page.getByTestId(
      'macro-pillar-node-cloud-observability',
    );
    await expect(obsPillarNode).toBeVisible();
    await obsPillarNode.click();
    await expect(
      page.getByTestId('subtree-lesson-node-cloud-obs-1'),
    ).toBeVisible({ timeout: 10000 });

    await page.getByTestId('cmd-k-trigger').click();
    await page.getByTestId('command-palette-input').fill('Financial Copilot');
    await page.getByTestId('cmd-result-lesson-merge-4-ai-copilot').click();
    await expect(
      page.getByTestId('lesson-workspace').getByText(/Financial Copilot/i).first(),
    ).toBeVisible({ timeout: 10000 });

    expect(consoleErrors, `Console errors: ${consoleErrors.join('\n')}`).toEqual([]);
    expect(pageErrors, `Page errors: ${pageErrors.join('\n')}`).toEqual([]);
  });
});
