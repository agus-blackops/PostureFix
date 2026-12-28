import { Text, View } from 'react-native';

import { useApp } from '../app/AppContext';
import { APP_VERSION } from '../app/version';
import { Button, ButtonGroup, Segmented } from '../components/controls';
import { Icon } from '../components/Icon';
import { LoadingIndicator, MorphShape, ProgressBar, WavyRing } from '../components/indicators';
import { Notice, Pill } from '../components/lists';
import { Appear, Pop } from '../components/motion';
import { OriMark } from '../components/Ori';
import { Card } from '../components/Surface';
import { expressionFor } from '../core/expression';
import { FAIR_PRESET } from '../core/fair';
import { formatDegrees, formatDuration } from '../core/format';
import { isAlerting, type Phase } from '../core/postureEngine';
import { PROFILE_HINTS, PROFILE_IDS, PROFILE_NAMES, PROFILE_SHORT_NAMES, calibrationKind, type ProfileId } from '../core/profiles';
import { DAY_NAMES, formatClock, weekdayIndex } from '../core/schedule';
import type { Routine } from '../core/stretches';
import { makeStyles, phaseColor, radius, roundedNumbers, spacing, type, useTheme, withAlpha } from '../theme';
import { PlanCard } from './PlanCard';
import { Screen } from './Screen';

/** Ángulo que llena el anillo entero. */
const MAX_ANGLE = 70;

const PHASE_LABEL: Record<Phase, string> = {
  idle: 'En pausa',
  ok: 'Postura correcta',
  slouching: 'Te estás agachando',
  scare: '¡Enderézate!',
  countdown: 'Cuenta atrás',
  alarm: '¡Alerta de postura!',
  cooldown: 'Recuperado',
};

const PROFILE_OPTIONS = PROFILE_IDS.map((id) => ({ value: id, label: PROFILE_SHORT_NAMES[id] }));

const useStyles = makeStyles((t) => ({
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gaugeCard: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxl },
  shape: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  degrees: { ...roundedNumbers, fontSize: 60, lineHeight: 66, fontWeight: '700', letterSpacing: -0.5, color: t.colors.label },
  ready: { fontSize: 44, lineHeight: 52, fontWeight: '700', letterSpacing: -0.5, color: t.colors.label },
  caption: { ...type.subheadline, color: t.colors.secondaryLabel, marginTop: -2 },
  phase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.capsule,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  phaseDot: { width: 8, height: 8, borderRadius: 4 },
  phaseLabel: { ...type.headline },
  detail: { flexDirection: 'row', gap: spacing.xl },
  detailItem: { alignItems: 'center', gap: 2 },
  detailValue: { ...type.headline, ...roundedNumbers, color: t.colors.label },
  detailLabel: { ...type.caption1, color: t.colors.secondaryLabel },
  grace: { width: '100%', gap: spacing.sm },
  hint: { ...type.footnote, color: t.colors.tertiaryLabel, textAlign: 'center' },
  stats: { flexDirection: 'row', paddingVertical: spacing.lg, paddingHorizontal: 0, gap: 0 },
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: spacing.sm },
  statDivider: { borderLeftWidth: 0.5, borderLeftColor: t.colors.separator },
  statValue: { ...type.title2, ...roundedNumbers, color: t.colors.label },
  statLabel: { ...type.footnote, color: t.colors.secondaryLabel },
  profileHint: { ...type.caption1, color: t.colors.tertiaryLabel, textAlign: 'center', marginTop: spacing.xs },
  fair: { gap: spacing.md },
  fairHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fairTitle: { ...type.headline, color: t.colors.tintText },
  fairBody: { ...type.subheadline, color: t.colors.secondaryLabel },
  reminder: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center' },
  reminderText: { ...type.footnote, color: t.colors.secondaryLabel },
  footer: { ...type.footnote, color: t.colors.tertiaryLabel, textAlign: 'center', paddingHorizontal: spacing.lg },
}));

function whenText(date: Date | null): string {
  if (!date) return 'cuando vuelva a tocar';
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  const clock = formatClock(date.getHours() * 60 + date.getMinutes());
  return sameDay ? `hoy a las ${clock}` : `el ${DAY_NAMES[weekdayIndex(date)]} a las ${clock}`;
}

export function TodayScreen({
  onCalibrate,
  onLesson,
  onStretch,
}: {
  onCalibrate: () => void;
  onLesson: () => void;
  onStretch: (routine: Routine) => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { monitor } = useApp();
  const { settings, profile, engine, tilt, running, learning } = monitor;
  const auto = settings.calibrationMode === 'auto';
  const kind = auto ? 'upright' : calibrationKind(profile);
  const calibrated = kind !== 'none';
  const fairMode = settings.fairMode;
  // En modo feria se avisa aunque esté puesta la sesión de control.
  const controlMode = settings.controlMode && !fairMode;
  const thresholdDeg = fairMode ? Math.min(profile.thresholdDeg, FAIR_PRESET.thresholdDeg) : profile.thresholdDeg;
  const graceSeconds = fairMode ? FAIR_PRESET.graceMs / 1000 : profile.graceSeconds;
  const color = learning ? colors.tint : phaseColor(colors, engine.phase, controlMode);
  const alerting = isAlerting(engine.phase);
  const learningLabel = learning?.phase === 'learning' ? 'Aprendiendo tu postura' : 'Guarda el móvil y siéntate recto';
  const label = learning ? learningLabel : controlMode && alerting ? 'Mala postura registrada (sin avisar)' : PHASE_LABEL[engine.phase];
  // En automático y en pausa no hay nada que medir: el anillo luce entero.
  const resting = auto && !running && !fairMode;
  const { urgency, shape } = expressionFor(engine.phase, controlMode);
  const graceProgress = engine.badMs / Math.max(1, graceSeconds * 1000);
  const graceLeft = Math.max(0, (1 - graceProgress) * graceSeconds);
  const showGrace = engine.phase === 'slouching' && graceProgress > 0;
  const calibrating = monitor.calibration.step !== 'idle' && monitor.calibration.step !== 'done' && monitor.calibration.step !== 'failed';
  const profileName = PROFILE_NAMES[settings.activeProfile];

  const stats = [
    { value: String(engine.totalAlerts), label: 'alertas' },
    { value: formatDuration(engine.sessionBadMs), label: 'encorvado' },
    { value: formatDuration(engine.sessionMs), label: 'sesión' },
  ];

  return (
    <Screen
      title="PostureFix"
      titleAccent="ORI"
      subtitle={running ? `${learning ? 'Calibrando' : 'Vigilando'} · ${profileName}` : 'Si te agachas demasiado, te enteras.'}
      trailing={<OriMark size={48} bend={running && !learning ? engine.deviationDeg / Math.max(1, thresholdDeg) : 0} />}>
      <Appear index={1} style={styles.pills}>
        <Pill
          label={learning ? 'Calibrando' : running ? 'Vigilando' : 'En pausa'}
          color={learning ? colors.tint : running ? colors.green : colors.neutral}
          emphasized={running}
        />
        {monitor.fused ? <Pill label="Giroscopio + acelerómetro" color={colors.tint} /> : null}
        <Pill
          label={monitor.headphones.connected ? 'Auriculares' : 'Altavoz'}
          color={monitor.headphones.connected ? colors.green : colors.neutral}
          emphasized={monitor.headphones.connected}
        />
        {fairMode ? <Pill label="Demostración" color={colors.tint} emphasized /> : null}
        {controlMode ? <Pill label="Sesión de control" color={colors.yellow} emphasized /> : null}
        {running && monitor.outsideSchedule ? <Pill label="Fuera de horario" color={colors.neutral} emphasized /> : null}
      </Appear>

      <Appear index={2}>
        <Segmented
          options={PROFILE_OPTIONS}
          value={settings.activeProfile}
          onChange={(id: ProfileId) => monitor.setActiveProfile(id)}
          accessibilityLabel="Perfil"
          disabled={running}
        />
        <Text style={styles.profileHint}>{PROFILE_HINTS[settings.activeProfile]}</Text>
      </Appear>

      {fairMode ? (
        <Appear index={2}>
          <Card style={styles.fair}>
            <View style={styles.fairHead}>
              <Icon name="star" size={20} color={colors.tintText} />
              <Text style={styles.fairTitle}>Modo demostración</Text>
            </View>
            <Text style={styles.fairBody}>
              {calibrated
                ? 'Siéntate recto, pulsa «Empezar a vigilar» y encórvate: pita al segundo. La alarma dura unos segundos y suena más baja. Nada de esto va al historial.'
                : 'Primero calibra con el móvil en el bolsillo. Mientras, «Ver la secuencia» enseña la secuencia entera sin tener que agacharse.'}
            </Text>
            <Button
              label={monitor.previewing ? 'Sonando…' : 'Ver la secuencia'}
              onPress={() => void monitor.previewAlarm()}
              variant="prominent"
              color={colors.tint}
              onColor={colors.onTint}
              disabled={monitor.previewing}
              icon={<Icon name="bell" size={18} color={colors.onTint} />}
              haptic="medium"
            />
            <Button label="Salir del modo demostración" onPress={() => monitor.updateSettings({ fairMode: false })} variant="plain" />
          </Card>
        </Appear>
      ) : null}

      {monitor.sensorAvailable === false ? (
        <Notice
          tone="danger"
          title="Sin sensores de movimiento"
          body="Este dispositivo no tiene acelerómetro, así que no puede medir la postura. Prueba la versión del portátil, que mide con la cámara."
        />
      ) : null}

      {!calibrated && monitor.sensorAvailable !== false ? (
        <Notice
          tone="info"
          title={`Calibra el perfil «${profileName}»`}
          body="Guarda el móvil en el bolsillo del pecho o del pantalón, o sujétalo al cinturón. La calibración te guía con la voz: primero recto y luego un poco hacia delante."
          actions={[{ label: 'Calibrar ahora', onPress: onCalibrate }]}
        />
      ) : null}

      {monitor.sensorMoved ? (
        <Notice
          tone="danger"
          title="¿Has movido el móvil?"
          body="Después de un meneo el ángulo ha dado un salto grande: la postura guardada ya no describe tu espalda. La vigilancia no avisará hasta que recalibres."
          actions={[
            { label: 'Recalibrar', onPress: onCalibrate },
            { label: 'No lo he movido', onPress: monitor.dismissSensorMoved },
          ]}
        />
      ) : null}

      {running && monitor.outsideSchedule ? (
        <Notice
          tone="info"
          title="Fuera de tu horario"
          body={`No avisará ni contará tiempo hasta ${whenText(monitor.nextScheduleChange)}.`}
        />
      ) : null}

      {!auto && calibrated && profile.spreadDeg != null && profile.spreadDeg > 4 && !monitor.sensorMoved ? (
        <Notice
          tone="warn"
          title="Calibración poco fiable"
          body={`Las lecturas bailaban ±${profile.spreadDeg.toFixed(1).replace('.', ',')}° al calibrar. Quédate quieto y repite para medir con precisión.`}
          actions={[{ label: 'Repetir calibración', onPress: onCalibrate }]}
        />
      ) : null}

      <Appear index={3}>
        <Card style={styles.gaugeCard}>
          <View
            accessible
            accessibilityLabel={learning ? label : resting ? 'Listo para vigilar' : `Inclinación ${Math.round(engine.deviationDeg)} grados, umbral ${Math.round(thresholdDeg)}. ${label}.`}
            accessibilityLiveRegion="polite">
            <WavyRing
              size={236}
              stroke={16}
              progress={resting ? 1 : learning ? learning.progress : engine.deviationDeg / MAX_ANGLE}
              color={color}
              // La aurora es la postura buena; al agacharte manda el color del aviso.
              aurora={learning != null || urgency === 0}
              markAt={learning || resting ? undefined : thresholdDeg / MAX_ANGLE}
              urgency={urgency}>
              <View style={styles.shape}>
                <MorphShape shape={calibrating || learning ? 'circle' : shape} size={148} color={withAlpha(color, 0.13)} spin={urgency * 0.25} />
              </View>
              {calibrating ? (
                <>
                  <LoadingIndicator size={56} />
                  <Text style={styles.caption}>Calibrando…</Text>
                </>
              ) : learning ? (
                learning.phase === 'learning' ? (
                  <>
                    <Text style={styles.degrees}>{Math.round(learning.progress * 100)}%</Text>
                    <Text style={styles.caption}>Quédate quieto</Text>
                  </>
                ) : (
                  <LoadingIndicator size={64} />
                )
              ) : resting ? (
                <>
                  <Text style={styles.ready}>Listo</Text>
                  <Text style={styles.caption}>para vigilar</Text>
                </>
              ) : (
                <>
                  <Text style={styles.degrees}>{formatDegrees(engine.deviationDeg)}</Text>
                  <Text style={styles.caption}>{kind === 'two-step' ? 'de mala postura' : 'de inclinación'}</Text>
                </>
              )}
            </WavyRing>
          </View>

          <Pop trigger={label}>
            <View style={[styles.phase, { backgroundColor: withAlpha(color, 0.16) }]}>
              <View style={[styles.phaseDot, { backgroundColor: color }]} />
              <Text style={[styles.phaseLabel, { color: engine.phase === 'idle' ? colors.secondaryLabel : color }]}>{label}</Text>
            </View>
          </Pop>

          {tilt && tilt.pitchDeg != null && tilt.rollDeg != null ? (
            <View style={styles.detail}>
              <View style={styles.detailItem}>
                <Text style={styles.detailValue}>{formatDegrees(Math.abs(tilt.pitchDeg))}</Text>
                <Text style={styles.detailLabel}>{tilt.pitchDeg >= 0 ? 'hacia delante' : 'hacia atrás'}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailValue}>{formatDegrees(Math.abs(tilt.rollDeg))}</Text>
                <Text style={styles.detailLabel}>de lado</Text>
              </View>
            </View>
          ) : null}

          {learning ? (
            <Text style={styles.hint}>
              {learning.restarts > 2
                ? 'Te estás moviendo mucho: apoya la espalda y quédate quieto unos segundos.'
                : 'La postura que tengas ahora será tu referencia: espalda recta y hombros sueltos.'}
            </Text>
          ) : showGrace ? (
            <View style={styles.grace}>
              <Text style={styles.hint}>Pitido en {graceLeft.toFixed(1).replace('.', ',')} s si no te enderezas</Text>
              <ProgressBar progress={graceProgress} color={colors.yellow} height={6} />
            </View>
          ) : (
            <Text style={styles.hint}>
              {resting ? 'Pulsa, guarda el móvil y siéntate recto: la app aprende tu postura sola.' : `Umbral ${formatDegrees(thresholdDeg)} · la marca del anillo`}
            </Text>
          )}
        </Card>
      </Appear>

      <Appear index={4}>
        <Button
          label={running ? 'Parar vigilancia' : calibrated ? 'Empezar a vigilar' : 'Calibra antes de empezar'}
          onPress={() => (running ? monitor.stop() : void monitor.start())}
          variant="prominent"
          size="large"
          color={running ? colors.red : undefined}
          onColor={running ? colors.onStatus : undefined}
          disabled={!calibrated || calibrating || monitor.sensorAvailable === false}
          selected={running}
          haptic="medium"
        />
      </Appear>

      <Appear index={5}>
        <ButtonGroup
          items={[
            {
              label: calibrating ? 'Calibrando…' : auto ? 'Calibrar a mano' : 'Calibrar',
              onPress: onCalibrate,
              disabled: monitor.sensorAvailable === false || learning != null,
            },
            { label: monitor.previewing ? 'Sonando…' : 'Probar alerta', onPress: () => void monitor.previewAlarm(), disabled: monitor.previewing },
          ]}
        />
      </Appear>

      <Appear index={6}>
        <Card style={styles.stats}>
          {stats.map((stat, index) => (
            <View key={stat.label} style={[styles.stat, index > 0 && styles.statDivider]}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {stat.value}
              </Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </Card>
        {monitor.reminderLeftMs != null && !monitor.outsideSchedule ? (
          <View style={[styles.reminder, { marginTop: spacing.sm }]}>
            <Icon name="clock" size={15} color={colors.secondaryLabel} />
            <Text style={styles.reminderText}>Próximo descanso en {Math.ceil(monitor.reminderLeftMs / 60_000)} min</Text>
          </View>
        ) : null}
      </Appear>

      <Appear index={7}>
        <PlanCard onStretch={onStretch} onLesson={onLesson} />
      </Appear>

      <Text style={styles.footer}>
        PostureFix ORI {APP_VERSION} · Vigila con la app abierta: el sistema apaga los sensores al bloquear el
        móvil.
      </Text>
    </Screen>
  );
}
