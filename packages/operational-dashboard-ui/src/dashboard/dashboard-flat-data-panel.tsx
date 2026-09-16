import {
  Content,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Grid,
  GridItem,
  Stack,
  StackItem,
} from "@patternfly/react-core";
import type { DescriptionListProps } from "@patternfly/react-core";
import type { ReactNode } from "react";

export interface DashboardFlatDataRow {
  key: string;
  term: ReactNode;
  description: ReactNode;
}

const DEFAULT_HORIZONTAL_TERM_WIDTH = {
  default: "24ch",
} as const satisfies DescriptionListProps["horizontalTermWidthModifier"];

function chunkRows(
  rows: readonly DashboardFlatDataRow[],
  pairsPerRow: number,
): DashboardFlatDataRow[][] {
  const rowGroups: DashboardFlatDataRow[][] = [];

  for (let index = 0; index < rows.length; index += pairsPerRow) {
    rowGroups.push(rows.slice(index, index + pairsPerRow));
  }

  return rowGroups;
}

function FlatDataPair({
  horizontalTermWidthModifier,
  isCompact,
  row,
}: Readonly<{
  horizontalTermWidthModifier?: DescriptionListProps["horizontalTermWidthModifier"];
  isCompact: boolean;
  row: DashboardFlatDataRow;
}>) {
  return (
    <DescriptionList
      horizontalTermWidthModifier={horizontalTermWidthModifier}
      isCompact={isCompact}
      isFluid
      isHorizontal
      className="hypershell-dashboard-flat-data__pair-list"
    >
      <DescriptionListGroup>
        <DescriptionListTerm>{row.term}</DescriptionListTerm>
        <DescriptionListDescription>
          {row.description}
        </DescriptionListDescription>
      </DescriptionListGroup>
    </DescriptionList>
  );
}

function FlatDataDescriptionList({
  ariaLabel,
  columnModifier,
  horizontalTermWidthModifier,
  isCompact,
  rows,
}: Readonly<{
  ariaLabel: string;
  columnModifier?: DescriptionListProps["columnModifier"];
  horizontalTermWidthModifier?: DescriptionListProps["horizontalTermWidthModifier"];
  isCompact: boolean;
  rows: readonly DashboardFlatDataRow[];
}>) {
  return (
    <DescriptionList
      aria-label={ariaLabel}
      columnModifier={columnModifier}
      horizontalTermWidthModifier={horizontalTermWidthModifier}
      isCompact={isCompact}
      isHorizontal
      className="hypershell-dashboard-flat-data__list"
    >
      {rows.map((row) => (
        <DescriptionListGroup key={row.key}>
          <DescriptionListTerm>{row.term}</DescriptionListTerm>
          <DescriptionListDescription>
            {row.description}
          </DescriptionListDescription>
        </DescriptionListGroup>
      ))}
    </DescriptionList>
  );
}

function PairedFlatDataPanel({
  ariaLabel,
  horizontalTermWidthModifier,
  isCompact,
  pairsPerRow,
  rows,
}: Readonly<{
  ariaLabel: string;
  horizontalTermWidthModifier?: DescriptionListProps["horizontalTermWidthModifier"];
  isCompact: boolean;
  pairsPerRow: number;
  rows: readonly DashboardFlatDataRow[];
}>) {
  const rowGroups = chunkRows(rows, pairsPerRow);

  return (
    <div
      aria-label={ariaLabel}
      className="hypershell-dashboard-flat-data hypershell-dashboard-flat-data--paired"
      role="group"
    >
      <Grid hasGutter className="hypershell-dashboard-flat-data__paired-grid">
        {rowGroups.map((pair) => (
          <GridItem key={pair.map((row) => row.key).join("-")} span={12}>
            <Grid hasGutter>
              {pair.map((row) => (
                <GridItem key={row.key} span={6}>
                  <FlatDataPair
                    horizontalTermWidthModifier={horizontalTermWidthModifier}
                    isCompact={isCompact}
                    row={row}
                  />
                </GridItem>
              ))}
            </Grid>
          </GridItem>
        ))}
      </Grid>
    </div>
  );
}

export function DashboardFlatDataPanel({
  ariaLabel,
  columnModifier,
  footer,
  horizontalTermWidthModifier = DEFAULT_HORIZONTAL_TERM_WIDTH,
  isCompact = true,
  pairsPerRow,
  rows,
}: Readonly<{
  ariaLabel: string;
  columnModifier?: DescriptionListProps["columnModifier"];
  footer?: ReactNode;
  horizontalTermWidthModifier?: DescriptionListProps["horizontalTermWidthModifier"];
  isCompact?: boolean;
  pairsPerRow?: number;
  rows: readonly DashboardFlatDataRow[];
}>) {
  const descriptionList =
    pairsPerRow !== undefined && pairsPerRow > 1 ? (
      <PairedFlatDataPanel
        ariaLabel={ariaLabel}
        horizontalTermWidthModifier={horizontalTermWidthModifier}
        isCompact={isCompact}
        pairsPerRow={pairsPerRow}
        rows={rows}
      />
    ) : (
      <div className="hypershell-dashboard-flat-data">
        <FlatDataDescriptionList
          ariaLabel={ariaLabel}
          columnModifier={columnModifier}
          horizontalTermWidthModifier={horizontalTermWidthModifier}
          isCompact={isCompact}
          rows={rows}
        />
      </div>
    );

  if (!footer) {
    return descriptionList;
  }

  return (
    <Stack hasGutter className="hypershell-dashboard-flat-data">
      <StackItem>{descriptionList}</StackItem>
      <StackItem>
        <Content
          component="p"
          className="hypershell-dashboard-flat-data__footer"
        >
          {footer}
        </Content>
      </StackItem>
    </Stack>
  );
}
