import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  type Type,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { HomeEmptyDistributeTrack } from '../../home/cards/empty-distribute-track';
import { HomeNewMilestone } from '../../home/cards/new-milestone';
import { PreviewAccountAccess } from './account-access';
import { PreviewActivateAgentDialog } from './activate-agent-dialog';
import { PreviewAnalyticsCard } from './analytics-card';
import { PreviewAnomalyAlert } from './anomaly-alert';
import { PreviewBarChartCard } from './bar-chart-card';
import { PreviewBookAppointment } from './book-appointment';
import { PreviewCardOverview } from './card-overview';
import { PreviewClaimableBalance } from './claimable-balance';
import { PreviewCodespacesCard } from './codespaces-card';
import { PreviewContributionHistory } from './contribution-history';
import { PreviewContributionsActivity } from './contributions-activity';
import { PreviewContributors } from './contributors';
import { PreviewCoverArt } from './cover-art';
import { PreviewDividendIncome } from './dividend-income';
import { PreviewEmptyConnectBank } from './empty-connect-bank';
import { PreviewEmptyExploreCatalog } from './empty-explore-catalog';
import { PreviewEnvironmentVariables } from './environment-variables';
import { PreviewFaq } from './faq';
import { PreviewFeedbackForm } from './feedback-form';
import { PreviewFileUpload } from './file-upload';
import { PreviewFrontDoor } from './front-door';
import { PreviewGithubProfile } from './github-profile';
import { PreviewIconPreviewGrid } from './icon-preview-grid';
import { PreviewIndexInvesting } from './index-investing';
import { PreviewInviteTeam } from './invite-team';
import { PreviewInvoice } from './invoice';
import { PreviewKitchenIsland } from './kitchen-island';
import { PreviewLiveWaveform } from './live-waveform';
import { PreviewLoadingCard } from './loading-card';
import { PreviewNoTeamMembers } from './no-team-members';
import { PreviewNotFound } from './not-found';
import { PreviewNotificationSettings } from './notification-settings';
import { PreviewObservabilityCard } from './observability-card';
import { PreviewPayments } from './payments';
import { PreviewPayoutThreshold } from './payout-threshold';
import { PreviewPieChartCard } from './pie-chart-card';
import { PreviewPowerUsage } from './power-usage';
import { PreviewPreferences } from './preferences';
import { PreviewQrConnect } from './qr-connect';
import { PreviewReceivingMethod } from './receiving-method';
import { PreviewRecentTransactions } from './recent-transactions';
import { PreviewReleaseCatalog } from './release-catalog';
import { PreviewReportBug } from './report-bug';
import { PreviewRollerShades } from './roller-shades';
import { PreviewSavingsProgress } from './savings-progress';
import { PreviewSavingsTargets } from './savings-targets';
import { PreviewShippingAddress } from './shipping-address';
import { PreviewShortcuts } from './shortcuts';
import { PreviewSidebarNav } from './sidebar-nav';
import { PreviewSkeletonLoading } from './skeleton-loading';
import { PreviewSleepReport } from './sleep-report';
import { PreviewSocialLinks } from './social-links';
import { PreviewStockPerformance } from './stock-performance';
import { PreviewStyleOverview } from './style-overview';
import { PreviewSyncingState } from './syncing-state';
import { PreviewTransferFunds } from './transfer-funds';
import { PreviewTypographySpecimen } from './typography-specimen';
import { PreviewUiElements } from './ui-elements';
import { PreviewUpcomingPayments } from './upcoming-payments';
import { PreviewUsageCard } from './usage-card';
import { PreviewVisitors } from './visitors';
import { PreviewWeeklyFitnessSummary } from './weekly-fitness-summary';

/** Every card, in the order shadcn's Create shows them. */
const CARDS: readonly Type<unknown>[] = [
  PreviewContributionHistory,
  HomeEmptyDistributeTrack,
  PreviewQrConnect,
  PreviewDividendIncome,
  PreviewIndexInvesting,
  PreviewSyncingState,
  PreviewPayoutThreshold,
  PreviewClaimableBalance,
  PreviewPreferences,
  PreviewSavingsProgress,
  PreviewKitchenIsland,
  PreviewSavingsTargets,
  PreviewRecentTransactions,
  PreviewSidebarNav,
  PreviewFaq,
  PreviewPayments,
  PreviewFrontDoor,
  PreviewReleaseCatalog,
  PreviewAccountAccess,
  PreviewCardOverview,
  PreviewTransferFunds,
  PreviewCoverArt,
  PreviewLoadingCard,
  PreviewReceivingMethod,
  PreviewPowerUsage,
  PreviewEmptyConnectBank,
  PreviewUpcomingPayments,
  PreviewRollerShades,
  PreviewStockPerformance,
  PreviewEmptyExploreCatalog,
  HomeNewMilestone,
  PreviewSocialLinks,
  PreviewNotificationSettings,
  PreviewStyleOverview,
  PreviewTypographySpecimen,
  PreviewCodespacesCard,
  PreviewInvoice,
  PreviewIconPreviewGrid,
  PreviewUiElements,
  PreviewObservabilityCard,
  PreviewShippingAddress,
  PreviewEnvironmentVariables,
  PreviewBarChartCard,
  PreviewInviteTeam,
  PreviewActivateAgentDialog,
  PreviewSkeletonLoading,
  PreviewPieChartCard,
  PreviewNoTeamMembers,
  PreviewReportBug,
  PreviewContributors,
  PreviewFeedbackForm,
  PreviewBookAppointment,
  PreviewSleepReport,
  PreviewGithubProfile,
  PreviewWeeklyFitnessSummary,
  PreviewFileUpload,
  PreviewAnalyticsCard,
  PreviewUsageCard,
  PreviewShortcuts,
  PreviewAnomalyAlert,
  PreviewLiveWaveform,
  PreviewVisitors,
  PreviewContributionsActivity,
  PreviewNotFound,
];

/**
 * Where each column starts, for two and three columns: where CSS columns
 * broke the list, measured (the same in lyra and nova).
 */
const STARTS: Record<number, readonly number[]> = {
  1: [0],
  2: [0, 30],
  3: [0, 21, 40],
};

/** Rows added at each step. */
const ROWS_PER_STEP = 2;

/**
 * The cards in one, two or three columns, as the frame fits (the widths of
 * Tailwind's @3xl and @6xl), each column a list read in order: column after
 * column, as CSS columns showed them. Real columns, not CSS columns: CSS
 * columns balance every card again at each one added — the cards drawn a few
 * at a time moved from column to column, and drawn at once WebKit on CI froze
 * for more than 20 s. Here a column only grows at its bottom: drawn a few rows
 * at a time, one step per task (the browser paints and answers in between),
 * and shown as they come, nothing moves.
 */
@Component({
  selector: 'app-preview-card-columns',
  imports: [NgComponentOutlet],
  template: `
    @for (column of columns(); track $index) {
      <div class="flex min-w-0 flex-1 flex-col gap-6">
        @for (card of column; track card; let row = $index) {
          @if (row < rows()) {
            <ng-container [ngComponentOutlet]="card" />
          }
        }
      </div>
    }
  `,
  host: { class: 'flex items-start gap-6' },
  encapsulation: ViewEncapsulation.None,
})
export class PreviewCardColumns {
  /** How many columns the frame fits; 0 until measured. */
  private readonly count = signal(0);

  /** Rows drawn so far, in every column. */
  private readonly rows = signal(0);

  private readonly columns = computed(() => {
    const starts = STARTS[this.count()] ?? [];
    return starts.map((start, i) => CARDS.slice(start, starts[i + 1]));
  });

  constructor() {
    const host = inject(ElementRef).nativeElement as HTMLElement;
    const injector = inject(Injector);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: ResizeObserver | undefined;
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(timer);
      observer?.disconnect();
    });
    const step = () => {
      timer = setTimeout(() => {
        this.rows.update((rows) => rows + ROWS_PER_STEP);
        const longest = Math.max(...this.columns().map((c) => c.length));
        if (this.rows() < longest) afterNextRender(step, { injector });
      });
    };
    // In the browser, after render: the frame's width (none on the server).
    afterNextRender(() => {
      const fit = (width: number) =>
        width >= 72 * 16 ? 3 : width >= 48 * 16 ? 2 : 1;
      this.count.set(fit(host.clientWidth));
      observer = new ResizeObserver(([entry]) =>
        this.count.set(fit(entry.contentRect.width)),
      );
      observer.observe(host);
      step();
    });
  }
}
