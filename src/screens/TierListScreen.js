import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../components/AppText";
import { TenGrid } from "../components/MyTen";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StackHeader, useStackHeaderScroll } from "../components/ScreenHeader";
import { STierOrderSheet } from "../components/STierOrderSheet";
import { TierListRows } from "../components/TierListRows";
import { useMoviesVersion } from "../data/movies";
import { useFriends } from "../store/friendsStore";
import { useMovieStore } from "../store/movieStore";
import { useProfileStore } from "../store/profileStore";
import { spacing } from "../theme/spacing";
import { fonts, typography } from "../theme/typography";
import { useColors } from "../theme/useColors";
import { getTen } from "../utils/myTen";
import { getTier } from "../utils/tiers";
import { t } from "../i18n";

// A whole tier list, S to F — yours, or a friend's (`friendId`). Opened
// from the tier summary on a profile, and from its owner's title. At its
// top, the Ten (utils/myTen): the first ten S films, in their owner's
// order — on a friend's, ringed in gold where you tiered the film S too.
// S is in its owner's order; on yours its letter opens the sheet that
// sets it.
export const TierListScreen = ({ navigation, route }) => {
  // Re-render when movies this screen asked for arrive (data/movies).
  useMoviesVersion();
  const headerScroll = useStackHeaderScroll();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const friendId = route?.params?.friendId;
  const ownWatched = useMovieStore((state) => state.watched);
  const { friends } = useFriends();
  const friend = friendId ? friends.find((item) => item.id === friendId) : null;
  const entries = friendId ? friend?.watched ?? [] : ownWatched;
  const ownOrder = useProfileStore((state) => state.topTen) ?? [];
  const sOrder = friendId ? friend?.topTen ?? [] : ownOrder;
  const [isOrdering, setIsOrdering] = useState(false);
  const openMovie = (movieId) => navigation.push("MovieDetails", { movieId });
  const { ten } = getTen(entries, sOrder);
  const mySIds = new Set(ownWatched.filter((entry) => getTier(entry) === "S").map((entry) => entry.movieId));
  const shared = friendId ? new Set(ten.filter((movie) => mySIds.has(movie.id)).map((movie) => movie.id)) : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StackHeader
        title={friend ? t("{name}'s tier list", { name: friend.name.split(" ")[0] }) : t("Your tier list")}
        onBack={() => navigation.goBack()}
        scrollY={headerScroll.scrollY}
      />
      <Animated.ScrollView
        onScroll={headerScroll.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingTop: spacing.sm,
          paddingBottom: insets.bottom + spacing.xl,
        }}
      >
        <View style={styles.ten}>
          <Text style={[styles.tenTitle, { color: colors.textPrimary }]}>
            {friendId ? t("Their Ten · {count}/10", { count: ten.length }) : t("My Ten · {count}/10", { count: ten.length })}
          </Text>
          <TenGrid movies={ten} onPressSlot={(movie) => openMovie(movie.id)} ring={shared} />
          {ten.length === 0 && !friendId && (
            <Text style={[styles.tenNote, { color: colors.textMuted }]}>{t("Only S films get in.")}</Text>
          )}
          {shared?.size > 0 && (
            <Text style={[styles.tenNote, { color: colors.textSecondary }]}>
              {t("{count} in common with your S tier", { count: shared.size })}
            </Text>
          )}
        </View>
        <TierListRows
          entries={entries}
          onOpen={openMovie}
          onSeeUntiered={
            friendId ? undefined : () => navigation.navigate("Library", { showUntiered: true })
          }
          sOrder={sOrder}
          onOrderS={friendId ? undefined : () => setIsOrdering(true)}
        />
      </Animated.ScrollView>
      {!friendId && <STierOrderSheet visible={isOrdering} onClose={() => setIsOrdering(false)} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ten: {
    gap: spacing.sm + 2,
    marginBottom: spacing.lg + spacing.sm,
  },
  tenTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 19,
    lineHeight: 25,
  },
  tenNote: {
    ...typography.caption,
  },
});

export default TierListScreen;
