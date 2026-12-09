import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export const StatCards = ({ stats }) => (
  <Grid columns={{ minWidth: 180, max: 5 }} gap={4}>
    {stats.map((stat) => (
      <Card key={stat.label}>
        <VStack gap={1}>
          <Text type="supporting" color="secondary">
            {stat.label}
          </Text>
          <Text type="display-2" hasTabularNumbers>
            {stat.value}
          </Text>
        </VStack>
      </Card>
    ))}
  </Grid>
);
