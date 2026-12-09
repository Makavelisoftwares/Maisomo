import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";

export default function Loading() {
  return (
    <VStack gap={4}>
      <Skeleton width={240} height={32} />
      <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <Skeleton key={index} height={320} index={index} />
        ))}
      </Grid>
    </VStack>
  );
}
