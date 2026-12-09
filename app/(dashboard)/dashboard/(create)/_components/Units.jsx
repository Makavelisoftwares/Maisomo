import { List, ListItem } from "@astryxdesign/core/List";
import { ChevronRight } from "lucide-react";

export const UnitsSideBar = ({ courseId, chapters }) => (
  <List hasDividers>
    {chapters.map((chapter) => (
      <ListItem
        key={chapter.id}
        label={chapter.title}
        href={`/dashboard/new/${courseId}/chapter/${chapter.id}`}
        endContent={<ChevronRight size={16} />}
      />
    ))}
  </List>
);
