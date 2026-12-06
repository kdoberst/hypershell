import {
  Alert,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
  Content,
  ExpandableSection,
  Flex,
  FlexItem,
  Gallery,
  Label,
  List,
  ListItem,
  PageSection,
  Stack,
  Tab,
  Tabs,
  TabTitleText,
  Title,
  Tooltip,
} from "@patternfly/react-core";
import {
  AngleRightIcon,
  ArrowRightIcon,
  BookIcon,
  ChartLineIcon,
  ClusterIcon,
  KeyIcon,
  NetworkIcon,
  RobotIcon,
  TerminalIcon,
  WrenchIcon,
} from "@patternfly/react-icons";
import { useState, type ComponentType } from "react";
import { useIntl } from "react-intl";

import type { SpecCatalog, SpecFile } from "../domain/spec-document";
import {
  countFiles,
  guideSpec,
  missingEntries,
  unplacedFiles,
  type MapChapter,
  type MapSection,
  type SpecMap,
} from "../domain/spec-map";
import { messages } from "../messages";
import { useSpecVersions } from "./use-spec-map";

/** Where the reader is in the map. */
export interface GuideLocation {
  tab: string | undefined;
  chapter: string | undefined;
  /** Index of the section within its chapter. */
  section: number | undefined;
}

export const GUIDE_HOME: GuideLocation = {
  tab: undefined,
  chapter: undefined,
  section: undefined,
};

const ICONS: Record<string, ComponentType> = {
  cluster: ClusterIcon,
  gateway: NetworkIcon,
  access: KeyIcon,
  agent: RobotIcon,
  observe: ChartLineIcon,
  tools: TerminalIcon,
  build: WrenchIcon,
};

function ChapterIcon({ name }: { name: string }) {
  const Icon = ICONS[name] ?? BookIcon;
  return (
    <span aria-hidden="true" className="sv-guide__icon">
      <Icon />
    </span>
  );
}

type LabelColor = "green" | "blue" | "purple" | "grey" | "orange";

function statusColor(status: string | undefined): LabelColor {
  const value = status?.toLowerCase() ?? "";
  if (/^(active|implemented|approved)/u.test(value)) return "green";
  if (/^(draft|proposed)/u.test(value)) return "blue";
  if (value.startsWith("transitional")) return "purple";
  if (value === "") return "grey";
  return "orange";
}

interface GuideViewProps {
  map: SpecMap;
  catalog: SpecCatalog;
  location: GuideLocation;
  onNavigate: (location: GuideLocation) => void;
  onOpenSpec: (file: SpecFile) => void;
}

/** Tabs -> chapters -> sections -> specs, summaries first, details last. */
export function GuideView(props: GuideViewProps) {
  const { map, location } = props;
  const chapter = map.chapters.find((entry) => entry.id === location.chapter);
  const section =
    chapter && location.section !== undefined
      ? chapter.sections[location.section]
      : undefined;
  if (chapter && section && location.section !== undefined) {
    return (
      <SectionPage
        {...props}
        chapter={chapter}
        index={location.section}
        section={section}
      />
    );
  }
  if (chapter) return <ChapterPage {...props} chapter={chapter} />;
  return <HomePage {...props} />;
}

interface CrumbsProps {
  map: SpecMap;
  chapter: MapChapter;
  section?: MapSection;
  onNavigate: (location: GuideLocation) => void;
}

function Crumbs({ map, chapter, section, onNavigate }: CrumbsProps) {
  const intl = useIntl();
  const tab = map.tabs.find((entry) => entry.id === chapter.tab);
  return (
    <Breadcrumb>
      <BreadcrumbItem>
        <Button
          isInline
          onClick={() => {
            onNavigate({ ...GUIDE_HOME, tab: chapter.tab });
          }}
          variant="link"
        >
          {tab
            ? intl.formatMessage(messages.guideCrumbTab, { tab: tab.title })
            : intl.formatMessage(messages.guideTitle)}
        </Button>
      </BreadcrumbItem>
      {section ? (
        [
          <BreadcrumbItem key="chapter">
            <Button
              isInline
              onClick={() => {
                onNavigate({
                  tab: chapter.tab,
                  chapter: chapter.id,
                  section: undefined,
                });
              }}
              variant="link"
            >
              {chapter.title}
            </Button>
          </BreadcrumbItem>,
          <BreadcrumbItem isActive key="section">
            {section.title}
          </BreadcrumbItem>,
        ]
      ) : (
        <BreadcrumbItem isActive>{chapter.title}</BreadcrumbItem>
      )}
    </Breadcrumb>
  );
}

function HomePage({ map, catalog, location, onNavigate }: GuideViewProps) {
  const intl = useIntl();
  const tabId = location.tab ?? map.tabs[0]?.id;
  const tab = map.tabs.find((entry) => entry.id === tabId);
  const chapters = map.chapters.filter((chapter) => chapter.tab === tabId);
  const unplaced = unplacedFiles(catalog, map);
  const missing = missingEntries(catalog, map);
  const showPicture = tabId === map.tabs[0]?.id && map.picture.length > 0;

  return (
    <>
      <PageSection>
        <Title headingLevel="h1">
          {intl.formatMessage(messages.guidePageTitle, { product: map.title })}
        </Title>
        <Content className="sv-guide__lead" component="p">
          {map.summary}
        </Content>
      </PageSection>
      <PageSection
        className="sv-guide__tabs"
        padding={{ default: "noPadding" }}
      >
        <Tabs
          activeKey={tabId}
          aria-label={intl.formatMessage(messages.guideTabsLabel)}
          inset={{ default: "insetLg" }}
          onSelect={(_event, key) => {
            onNavigate({ ...GUIDE_HOME, tab: String(key) });
          }}
        >
          {map.tabs.map((entry) => (
            <Tab
              eventKey={entry.id}
              key={entry.id}
              title={<TabTitleText>{entry.title}</TabTitleText>}
            />
          ))}
        </Tabs>
      </PageSection>
      <PageSection variant="secondary">
        <Stack hasGutter>
          {unplaced.length > 0 ? <UnplacedAlert files={unplaced} /> : null}
          {missing.length > 0 ? (
            <Alert
              isInline
              title={intl.formatMessage(messages.guideMissingTitle, {
                count: missing.length,
              })}
              variant="warning"
            >
              <List isPlain>
                {missing.map((entry) => (
                  <ListItem key={entry}>
                    <code>{entry}</code>
                  </ListItem>
                ))}
              </List>
            </Alert>
          ) : null}
          {tab ? <Content component="p">{tab.summary}</Content> : null}
          {showPicture ? (
            <Card>
              <CardTitle>
                <Title headingLevel="h2" size="lg">
                  {intl.formatMessage(messages.guidePictureTitle)}
                </Title>
              </CardTitle>
              <CardBody>
                <Flex
                  alignItems={{ default: "alignItemsStretch" }}
                  className="sv-guide__flow"
                  direction={{ default: "column", lg: "row" }}
                  flexWrap={{ default: "nowrap" }}
                  gap={{ default: "gapSm" }}
                >
                  {map.picture.map((tier, index) => (
                    <Flex
                      alignItems={{ default: "alignItemsCenter" }}
                      flex={{ default: "flex_1" }}
                      flexWrap={{ default: "nowrap" }}
                      gap={{ default: "gapSm" }}
                      key={tier.label}
                    >
                      <FlexItem
                        className="sv-guide__tier"
                        flex={{ default: "flex_1" }}
                      >
                        <Title headingLevel="h3" size="md">
                          {tier.chapter ? (
                            <Button
                              isInline
                              onClick={() => {
                                onNavigate({
                                  tab: undefined,
                                  chapter: tier.chapter,
                                  section: undefined,
                                });
                              }}
                              variant="link"
                            >
                              {tier.label}
                            </Button>
                          ) : (
                            tier.label
                          )}
                        </Title>
                        <Content className="sv-guide__muted" component="small">
                          {tier.detail}
                        </Content>
                      </FlexItem>
                      {index < map.picture.length - 1 ? (
                        <ArrowRightIcon
                          aria-hidden="true"
                          className="sv-guide__arrow"
                        />
                      ) : null}
                    </Flex>
                  ))}
                </Flex>
              </CardBody>
            </Card>
          ) : null}
          {chapters.length === 1 && chapters[0] ? (
            <SectionGrid
              catalog={catalog}
              chapter={chapters[0]}
              onNavigate={onNavigate}
            />
          ) : (
            <Gallery hasGutter minWidths={{ default: "100%", md: "320px" }}>
              {chapters.map((chapter) => (
                <ChapterCard
                  catalog={catalog}
                  chapter={chapter}
                  key={chapter.id}
                  onOpen={() => {
                    onNavigate({
                      tab: chapter.tab,
                      chapter: chapter.id,
                      section: undefined,
                    });
                  }}
                />
              ))}
            </Gallery>
          )}
        </Stack>
      </PageSection>
    </>
  );
}

function UnplacedAlert({ files }: { files: string[] }) {
  const intl = useIntl();
  const [expanded, setExpanded] = useState(false);
  return (
    <Alert
      isInline
      title={intl.formatMessage(messages.guideUnplacedTitle, {
        count: files.length,
      })}
      variant="warning"
    >
      <ExpandableSection
        isExpanded={expanded}
        onToggle={(_event, value) => {
          setExpanded(value);
        }}
        toggleText={intl.formatMessage(
          expanded ? messages.guideUnplacedHide : messages.guideUnplacedShow,
        )}
      >
        <List isPlain>
          {files.map((file) => (
            <ListItem key={file}>
              <code>{file}</code>
            </ListItem>
          ))}
        </List>
      </ExpandableSection>
    </Alert>
  );
}

interface ChapterCardProps {
  catalog: SpecCatalog;
  chapter: MapChapter;
  onOpen: () => void;
}

function ChapterCard({ catalog, chapter, onOpen }: ChapterCardProps) {
  const intl = useIntl();
  const titleId = `sv-guide-chapter-${chapter.id}`;
  const specs = countFiles(
    catalog,
    chapter.sections.flatMap((section) => section.specs),
  );
  return (
    <Card isClickable isFullHeight>
      <CardHeader
        selectableActions={{
          onClickAction: onOpen,
          selectableActionAriaLabelledby: titleId,
        }}
      >
        <Flex
          alignItems={{ default: "alignItemsCenter" }}
          flexWrap={{ default: "nowrap" }}
          gap={{ default: "gapSm" }}
        >
          <ChapterIcon name={chapter.icon} />
          <CardTitle id={titleId}>
            <Title headingLevel="h2" size="lg">
              {chapter.title}
            </Title>
          </CardTitle>
        </Flex>
      </CardHeader>
      <CardBody>
        <Content className="sv-guide__question" component="p">
          {chapter.question}
        </Content>
        <Content className="sv-guide__muted" component="p">
          {chapter.summary}
        </Content>
      </CardBody>
      <CardFooter className="sv-guide__muted">
        {intl.formatMessage(messages.guideCountsJoin, {
          sections: intl.formatMessage(messages.guideChapterCounts, {
            sections: chapter.sections.length,
          }),
          specs: intl.formatMessage(messages.guideSpecCount, { specs }),
        })}
      </CardFooter>
    </Card>
  );
}

interface ChapterPageProps extends GuideViewProps {
  chapter: MapChapter;
}

function ChapterPage({ map, catalog, chapter, onNavigate }: ChapterPageProps) {
  return (
    <>
      <PageSection>
        <Stack hasGutter>
          <Crumbs chapter={chapter} map={map} onNavigate={onNavigate} />
          <Flex
            alignItems={{ default: "alignItemsCenter" }}
            gap={{ default: "gapSm" }}
          >
            <ChapterIcon name={chapter.icon} />
            <Title headingLevel="h1">{chapter.title}</Title>
          </Flex>
          <Content className="sv-guide__question" component="p">
            {chapter.question}
          </Content>
          <Content className="sv-guide__lead" component="p">
            {chapter.summary}
          </Content>
        </Stack>
      </PageSection>
      <PageSection variant="secondary">
        <SectionGrid
          catalog={catalog}
          chapter={chapter}
          onNavigate={onNavigate}
        />
      </PageSection>
    </>
  );
}

interface SectionGridProps {
  catalog: SpecCatalog;
  chapter: MapChapter;
  onNavigate: (location: GuideLocation) => void;
}

/** A chapter's sections as cards: a row with arrows for a timeline, else a grid. */
function SectionGrid({ catalog, chapter, onNavigate }: SectionGridProps) {
  const intl = useIntl();
  const timeline = chapter.layout === "timeline";
  const cards = chapter.sections.map((section, index) => {
    const titleId = `sv-guide-section-${chapter.id}-${String(index)}`;
    const open = () => {
      onNavigate({ tab: chapter.tab, chapter: chapter.id, section: index });
    };
    return (
      <Card isClickable isFullHeight key={section.title}>
        <CardHeader
          selectableActions={{
            onClickAction: open,
            selectableActionAriaLabelledby: titleId,
          }}
        >
          <CardTitle id={titleId}>
            <Title headingLevel="h2" size="lg">
              {section.title}
            </Title>
          </CardTitle>
        </CardHeader>
        <CardBody>
          <Content component="p">{section.summary}</Content>
        </CardBody>
        <CardFooter className="sv-guide__muted">
          {intl.formatMessage(messages.guideSpecCount, {
            specs: countFiles(catalog, section.specs),
          })}
        </CardFooter>
      </Card>
    );
  });
  return (
    <>
      {timeline ? (
        <Flex
          alignItems={{ default: "alignItemsStretch" }}
          className="sv-guide__timeline"
          flexWrap={{ default: "wrap", xl: "nowrap" }}
          gap={{ default: "gapSm" }}
        >
          {cards.map((card, index) => (
            <Flex
              alignItems={{ default: "alignItemsCenter" }}
              flex={{ default: "flex_1" }}
              flexWrap={{ default: "nowrap" }}
              gap={{ default: "gapSm" }}
              key={chapter.sections[index]?.title}
            >
              <FlexItem flex={{ default: "flex_1" }} className="sv-guide__step">
                {card}
              </FlexItem>
              {index < cards.length - 1 ? (
                <AngleRightIcon
                  aria-hidden="true"
                  className="sv-guide__arrow"
                />
              ) : null}
            </Flex>
          ))}
        </Flex>
      ) : (
        <Gallery hasGutter minWidths={{ default: "100%", md: "300px" }}>
          {cards}
        </Gallery>
      )}
    </>
  );
}

interface SectionPageProps extends GuideViewProps {
  chapter: MapChapter;
  section: MapSection;
  index: number;
}

function SectionPage({
  map,
  catalog,
  chapter,
  section,
  index,
  onNavigate,
  onOpenSpec,
}: SectionPageProps) {
  const intl = useIntl();
  const versions = useSpecVersions(
    section.specs
      .filter((spec) => spec.checked !== undefined)
      .map((spec) => spec.path),
  );
  const previous = chapter.sections[index - 1];
  const next = chapter.sections[index + 1];
  const go = (target: number) => {
    onNavigate({ tab: chapter.tab, chapter: chapter.id, section: target });
  };
  return (
    <>
      <PageSection>
        <Stack hasGutter>
          <Crumbs
            chapter={chapter}
            map={map}
            onNavigate={onNavigate}
            section={section}
          />
          <Title headingLevel="h1">{section.title}</Title>
          <Content className="sv-guide__lead" component="p">
            {section.summary}
          </Content>
        </Stack>
      </PageSection>
      <PageSection variant="secondary">
        <Stack hasGutter>
          {section.specs.map((entry) => {
            const spec = guideSpec(catalog, entry);
            const file = spec.file;
            const current = versions.get(entry.path);
            const stale =
              spec.checked !== undefined &&
              current !== undefined &&
              current !== spec.checked;
            return (
              <Card key={entry.path}>
                <CardHeader>
                  <Flex
                    alignItems={{ default: "alignItemsCenter" }}
                    gap={{ default: "gapSm" }}
                  >
                    <CardTitle>
                      <Title headingLevel="h2" size="lg">
                        {spec.title}
                      </Title>
                    </CardTitle>
                    <Label color={statusColor(spec.status)} isCompact>
                      {spec.status ??
                        intl.formatMessage(messages.guideNoStatus)}
                    </Label>
                    {stale ? (
                      <Tooltip
                        content={intl.formatMessage(messages.guideStaleHelp)}
                      >
                        <Label color="orange" isCompact tabIndex={0}>
                          {intl.formatMessage(messages.guideStale)}
                        </Label>
                      </Tooltip>
                    ) : null}
                    {spec.fileCount > 1 ? (
                      <Label isCompact variant="outline">
                        {intl.formatMessage(messages.guideFolderFiles, {
                          count: spec.fileCount,
                        })}
                      </Label>
                    ) : null}
                  </Flex>
                </CardHeader>
                <CardBody>
                  <Stack hasGutter>
                    <Content className="sv-guide__muted" component="small">
                      <code>{entry.path}</code>
                    </Content>
                    {file && spec.summary ? (
                      <Content component="p">{spec.summary}</Content>
                    ) : null}
                    {!file ? null : spec.rules.length > 0 ? (
                      <List>
                        {spec.rules.map((rule) => (
                          <ListItem key={rule}>{rule}</ListItem>
                        ))}
                      </List>
                    ) : spec.summary ? null : (
                      <Content className="sv-guide__muted" component="p">
                        {spec.purpose ??
                          intl.formatMessage(messages.guideNoPurpose)}
                      </Content>
                    )}
                    {file ? null : (
                      <Content component="p">
                        {intl.formatMessage(messages.guideNotFound)}
                      </Content>
                    )}
                  </Stack>
                </CardBody>
                {file ? (
                  <CardFooter>
                    <Button
                      onClick={() => {
                        onOpenSpec(file);
                      }}
                      variant="secondary"
                    >
                      {intl.formatMessage(messages.guideOpenSpec)}
                    </Button>
                  </CardFooter>
                ) : null}
              </Card>
            );
          })}
          <Flex justifyContent={{ default: "justifyContentSpaceBetween" }}>
            <FlexItem>
              {previous ? (
                <Button
                  onClick={() => {
                    go(index - 1);
                  }}
                  variant="link"
                >
                  {intl.formatMessage(messages.guidePrevious, {
                    title: previous.title,
                  })}
                </Button>
              ) : null}
            </FlexItem>
            <FlexItem>
              {next ? (
                <Button
                  onClick={() => {
                    go(index + 1);
                  }}
                  variant="link"
                >
                  {intl.formatMessage(messages.guideNext, {
                    title: next.title,
                  })}
                </Button>
              ) : null}
            </FlexItem>
          </Flex>
        </Stack>
      </PageSection>
    </>
  );
}
