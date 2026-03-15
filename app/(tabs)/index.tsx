import { StyleSheet, TouchableOpacity, ScrollView, View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDatabase } from '@/contexts/DatabaseContext';
import { useState, useEffect } from 'react';
import { getCai, getAntrenamente, getCompetitii } from '@/services/DatabaseService';

const C = {
  bg:        '#0F0D0A',
  surface:   '#1A1612',
  surfaceAlt:'#231E18',
  border:    '#2E2820',
  gold:      '#C8973A',
  goldLight: '#E2B86A',
  cream:     '#F5EDD8',
  muted:     '#7A6E60',
  faint:     '#3D3529',
  green:     '#4CAF7D',
  amber:     '#E6974A',
  red:       '#D45C5C',
};

const MONTHS = ['Ian','Feb','Mar','Apr','Mai','Iun','Iul','Aug','Sep','Oct','Nov','Dec'];

function barColor(v: number) {
  if (v > 80) return C.green;
  if (v > 60) return C.amber;
  return C.red;
}

function perfColor(v: number) {
  if (v > 90) return C.green;
  if (v > 75) return C.amber;
  return C.red;
}


function Divider() {
  return <View style={s.divider} />;
}

function SectionLabel({ children }: { children: string }) {
  return (
    <View style={s.sectionLabelRow}>
      <View style={s.sectionLabelLine} />
      <Text style={s.sectionLabelText}>{children}</Text>
    </View>
  );
}

function StatPill({ icon, value, label }: { icon: string; value: number; label: string }) {
  return (
    <View style={s.statPill}>
      <Text style={s.statPillIcon}>{icon}</Text>
      <Text style={s.statPillValue}>{value}</Text>
      <Text style={s.statPillLabel}>{label}</Text>
    </View>
  );
}

function NavTile({
  icon, title, subtitle, onPress,
}: { icon: string; title: string; subtitle: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={s.navTile} onPress={onPress} activeOpacity={0.75}>
      <View style={s.navTileIconWrap}>
        <Text style={s.navTileIcon}>{icon}</Text>
      </View>
      <View style={s.navTileText}>
        <Text style={s.navTileTitle}>{title}</Text>
        <Text style={s.navTileSubtitle}>{subtitle}</Text>
      </View>
      <Text style={s.navTileArrow}>›</Text>
    </TouchableOpacity>
  );
}

function BarChart({ data }: { data: number[] }) {
  const maxH = 80;
  const max  = Math.max(...data, 1);
  return (
    <View style={s.barChartWrap}>
      {data.map((v, i) => (
        <View key={i} style={s.barCol}>
          <View style={[s.barFill, { height: (v / max) * maxH, backgroundColor: barColor(v) }]} />
          <Text style={s.barMonthLabel}>{MONTHS[i]}</Text>
        </View>
      ))}
    </View>
  );
}

function PerformanceRow({ label, value }: { label: string; value: number }) {
  return (
    <View style={s.perfRow}>
      <Text style={s.perfLabel}>{label}</Text>
      <View style={s.perfTrack}>
        <View style={[s.perfFill, { width: `${value}%` as any, backgroundColor: perfColor(value) }]} />
      </View>
      <Text style={[s.perfValue, { color: perfColor(value) }]}>{Math.round(value)}%</Text>
    </View>
  );
}

function QuickStat({ icon, value, label }: { icon: string; value: string | number; label: string }) {
  return (
    <View style={s.quickStat}>
      <Text style={s.quickStatIcon}>{icon}</Text>
      <Text style={s.quickStatValue}>{value}</Text>
      <Text style={s.quickStatLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { isInitialized } = useDatabase();

  const [stats, setStats] = useState({ cai: 0, antrenamente: 0, competitii: 0 });
  const [chartData, setChartData] = useState({
    monthlyTraining:  [65, 78, 90, 81, 56, 85, 70, 88, 92, 75, 80, 85] as number[],
    horsePerformance: [85, 92, 78, 88, 95] as number[],
    upcomingEvents:   3,
  });

  useEffect(() => { if (isInitialized) loadStats(); }, [isInitialized]);

  const loadStats = async () => {
    try {
      const [caiData, antrenamenteData, competitiiData] = await Promise.all([
        getCai(), getAntrenamente(), getCompetitii(),
      ]);

      const currentYear = new Date().getFullYear();

      const monthlyTraining = antrenamenteData?.map((t: any) => {
        const d = new Date(t.data);
        return d.getFullYear() === currentYear ? d.getMonth() : -1;
      }).filter((m: number) => m >= 0)
        .reduce((acc: number[], m: number) => { acc[m] = (acc[m] || 0) + 1; return acc; }, new Array(12).fill(0))
        .map((c: number) => Math.min(c * 20, 100));

      const horsePerformance = caiData?.slice(0, 5).map(() =>
        Math.max(60, Math.min(95, 70 + Math.random() * 25))
      ) || [85, 92, 78, 88, 95];

      const upcomingEvents = competitiiData?.filter((c: any) => new Date(c.data) > new Date()).length || 0;

      setStats({
        cai:          caiData?.length || 0,
        antrenamente: antrenamenteData?.length || 0,
        competitii:   competitiiData?.length || 0,
      });
      setChartData({
        monthlyTraining:  monthlyTraining.length > 0 ? monthlyTraining : [65,78,90,81,56,85,70,88,92,75,80,85],
        horsePerformance,
        upcomingEvents,
      });
    } catch {
      setStats({ cai: 0, antrenamente: 0, competitii: 0 });
    }
  };

  const avgPerf = Math.round(
    chartData.horsePerformance.reduce((a, b) => a + b, 0) / chartData.horsePerformance.length
  );

  return (
    <SafeAreaView style={s.root}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>

        <View style={s.header}>
          <View>
            <Text style={s.headerEyebrow}>Bun venit în</Text>
            <Text style={s.headerTitle}>Paddock</Text>
          </View>
          <View style={s.headerBadge}>
            <Text style={s.headerBadgeText}>🏇</Text>
          </View>
        </View>

        <Text style={s.headerTagline}>Management ecvestru modern</Text>

        <Divider />

        <SectionLabel>Statisticile tale</SectionLabel>
        <View style={s.statsRow}>
          <StatPill icon="🐴" value={stats.cai}          label="Cai" />
          <View style={s.statsDot} />
          <StatPill icon="🏇" value={stats.antrenamente} label="Antrenamente" />
          <View style={s.statsDot} />
          <StatPill icon="🏆" value={stats.competitii}   label="Competiții" />
        </View>

        <Divider />

        <SectionLabel>Navigare rapidă</SectionLabel>
        <View style={s.navGroup}>
          <NavTile icon="🐴" title="Cai"          subtitle="Gestionare și profiluri"  onPress={() => router.push('cai' as any)} />
          <NavTile icon="🏇" title="Antrenamente" subtitle="Programare și urmărire"   onPress={() => router.push('antrenamente' as any)} />
          <NavTile icon="🏆" title="Competiții"   subtitle="Rezultate și clasamente"  onPress={() => router.push('competitii' as any)} />
        </View>

        <Divider />

        <SectionLabel>Antrenamente lunare</SectionLabel>
        <View style={s.card}>
          <BarChart data={chartData.monthlyTraining} />
          <View style={s.chartLegend}>
            <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: C.green }]} /><Text style={s.legendText}>Intens</Text></View>
            <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: C.amber }]} /><Text style={s.legendText}>Moderat</Text></View>
            <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: C.red   }]} /><Text style={s.legendText}>Scăzut</Text></View>
          </View>
        </View>

        <Divider />

        <SectionLabel>Performanță cai</SectionLabel>
        <View style={s.card}>
          {chartData.horsePerformance.map((v, i) => (
            <PerformanceRow key={i} label={`Cal ${i + 1}`} value={v} />
          ))}
        </View>

        <Divider />

        <SectionLabel>Rezumat</SectionLabel>
        <View style={s.quickStatsRow}>
          <QuickStat icon="📅" value={chartData.upcomingEvents} label="Evenimente viitoare" />
          <QuickStat icon="📊" value={`${avgPerf}%`}            label="Performanță medie" />
          <QuickStat icon="📈" value={stats.antrenamente}       label="Total antrenamente" />
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root:        { flex: 1, backgroundColor: C.bg },
  scroll:      { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },

  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    paddingTop:     28,
    paddingBottom:  4,
  },
  headerEyebrow: { fontSize: 13, color: C.muted, fontWeight: '400', letterSpacing: 1, textTransform: 'uppercase' },
  headerTitle:   { fontSize: 38, color: C.cream, fontWeight: '700', letterSpacing: -1, marginTop: 2 },
  headerBadge:   {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: C.surfaceAlt,
    borderWidth: 1, borderColor: C.gold,
    justifyContent: 'center', alignItems: 'center',
  },
  headerBadgeText: { fontSize: 26 },
  headerTagline:   { fontSize: 14, color: C.muted, fontWeight: '400', marginBottom: 28 },

  divider: { height: 1, backgroundColor: C.border, marginVertical: 24 },

  sectionLabelRow:  { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 10 },
  sectionLabelLine: { width: 3, height: 14, backgroundColor: C.gold, borderRadius: 2 },
  sectionLabelText: { fontSize: 12, color: C.goldLight, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },

  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statsDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.border },
  statPill: {
    flex: 1, alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 14, paddingVertical: 16,
    borderWidth: 1, borderColor: C.border,
  },
  statPillIcon:  { fontSize: 24, marginBottom: 6 },
  statPillValue: { fontSize: 26, fontWeight: '700', color: C.cream, marginBottom: 2 },
  statPillLabel: { fontSize: 11, color: C.muted, fontWeight: '500' },

  navGroup: { gap: 8 },
  navTile: {
    flexDirection:  'row',
    alignItems:     'center',
    backgroundColor: C.surface,
    borderRadius:   14,
    borderWidth:    1,
    borderColor:    C.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
  },
  navTileIconWrap: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: C.surfaceAlt,
    justifyContent: 'center', alignItems: 'center',
  },
  navTileIcon:     { fontSize: 20 },
  navTileText:     { flex: 1 },
  navTileTitle:    { fontSize: 15, color: C.cream, fontWeight: '600', marginBottom: 2 },
  navTileSubtitle: { fontSize: 12, color: C.muted },
  navTileArrow:    { fontSize: 22, color: C.gold, fontWeight: '300', marginTop: -2 },

  card: {
    backgroundColor: C.surface,
    borderRadius:    16,
    borderWidth:     1,
    borderColor:     C.border,
    padding:         16,
  },

  barChartWrap: {
    flexDirection:  'row',
    alignItems:     'flex-end',
    height:         96,
    gap:            4,
    marginBottom:   10,
  },
  barCol:          { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  barFill:         { width: '100%', borderRadius: 3, minHeight: 3 },
  barMonthLabel:   { fontSize: 9, color: C.faint, fontWeight: '500' },

  chartLegend: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 4 },
  legendItem:  { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:   { width: 7, height: 7, borderRadius: 3.5 },
  legendText:  { fontSize: 11, color: C.muted },

 
  perfRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  perfLabel: { width: 48, fontSize: 12, color: C.muted, fontWeight: '500' },
  perfTrack: { flex: 1, height: 6, backgroundColor: C.faint, borderRadius: 3, overflow: 'hidden' },
  perfFill:  { height: '100%', borderRadius: 3 },
  perfValue: { width: 38, fontSize: 12, fontWeight: '700', textAlign: 'right' },

 
  quickStatsRow: { flexDirection: 'row', gap: 8 },
  quickStat: {
    flex: 1, alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 14, paddingVertical: 16,
    borderWidth: 1, borderColor: C.border,
    gap: 4,
  },
  quickStatIcon:  { fontSize: 20 },
  quickStatValue: { fontSize: 20, fontWeight: '700', color: C.cream },
  quickStatLabel: { fontSize: 10, color: C.muted, textAlign: 'center', lineHeight: 14, paddingHorizontal: 4 },
});