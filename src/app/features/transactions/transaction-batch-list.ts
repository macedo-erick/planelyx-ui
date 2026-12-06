import { Component, computed, input, output } from '@angular/core';
import { Button } from 'primeng/button';

import { injectTranslate } from '../../core/i18n/translate';
import { Money } from '../../shared/models/common';
import { TransactionRequest } from '../../shared/models/transaction';
import { shortDate } from '../../shared/util/date-format';
import { formatMoneyUnmasked, sumMoney } from '../../shared/util/money';

/** One row waiting in the dialog to be filed with the rest. */
export interface QueuedTransaction {
  readonly key: number;
  readonly request: TransactionRequest;
  readonly currency: string;
  readonly categoryName: string;
  readonly sourceName: string;
}

/**
 * The rows gathered so far in the transaction dialog's batch mode.
 *
 * Unmasked amounts on purpose: these are figures the user is typing in right now, the same reason
 * the money input never hides them.
 */
@Component({
  selector: 'planelyx-transaction-batch-list',
  imports: [Button],
  template: `
    <section
      class="rounded-md border border-[var(--p-content-border-color)]"
      [attr.aria-label]="t('transactions.batch.listLabel')"
    >
      <header
        class="flex items-center justify-between gap-2 border-b border-[var(--p-content-border-color)] px-3 py-2 text-sm"
      >
        <span class="font-medium">{{
          t('transactions.batch.queued', { count: items().length })
        }}</span>
        @if (total()) {
          <span class="text-[var(--p-text-muted-color)]">{{ total() }}</span>
        }
      </header>
      <ul class="max-h-48 overflow-y-auto" aria-live="polite">
        @for (item of items(); track item.key) {
          <li class="flex items-center gap-2 px-3 py-1.5 text-sm">
            <span class="min-w-0 flex-1">
              <span class="block truncate">{{ item.request.description }}</span>
              <span class="block truncate text-xs text-[var(--p-text-muted-color)]">
                {{ date(item) }} · {{ item.categoryName }} · {{ item.sourceName }}
              </span>
            </span>
            <span class="tabular-nums">{{ amount(item) }}</span>
            <p-button
              type="button"
              icon="pi pi-times"
              severity="secondary"
              size="small"
              [text]="true"
              [rounded]="true"
              [ariaLabel]="
                t('transactions.batch.remove', { description: item.request.description })
              "
              (onClick)="removed.emit(item.key)"
            />
          </li>
        }
      </ul>
    </section>
  `,
})
export class TransactionBatchList {
  readonly items = input.required<readonly QueuedTransaction[]>();
  readonly removed = output<number>();

  protected readonly t = injectTranslate();

  /** Only summed when every row is in one currency; adding reais to dollars means nothing. */
  protected readonly total = computed(() => {
    const items = this.items();
    const currencies = new Set(items.map((item) => item.currency));
    if (currencies.size !== 1) {
      return '';
    }
    const total: Money = sumMoney(items.map((item) => item.request.amount));
    return formatMoneyUnmasked(total, items[0].currency);
  });

  protected amount(item: QueuedTransaction): string {
    return formatMoneyUnmasked(item.request.amount, item.currency);
  }

  protected date(item: QueuedTransaction): string {
    return shortDate(item.request.transactionDate);
  }
}
