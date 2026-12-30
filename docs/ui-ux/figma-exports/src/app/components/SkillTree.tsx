import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { CheckCircle, Lock, Circle } from "lucide-react";
import { motion } from "motion/react";

interface SkillNode {
  id: string;
  name: string;
  status: "completed" | "in-progress" | "locked" | "available";
  description?: string;
}

interface SkillTreeProps {
  nodes: SkillNode[];
  onNodeClick?: (node: SkillNode) => void;
}

export function SkillTree({ nodes, onNodeClick }: SkillTreeProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case "in-progress":
        return <Circle className="h-6 w-6 text-primary fill-primary" />;
      case "locked":
        return <Lock className="h-6 w-6 text-muted-foreground" />;
      case "available":
        return <Circle className="h-6 w-6 text-accent" />;
      default:
        return <Circle className="h-6 w-6 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "border-green-500 bg-green-500/10";
      case "in-progress":
        return "border-primary bg-primary/10";
      case "available":
        return "border-accent bg-accent/10 cursor-pointer hover:border-accent";
      default:
        return "border-muted bg-muted/30";
    }
  };

  return (
    <div className="relative">
      {/* Connection Line */}
      <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-muted" />

      {/* Nodes */}
      <div className="space-y-4">
        {nodes.map((node, index) => (
          <motion.div
            key={node.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative flex gap-4 items-center"
            onClick={() => onNodeClick?.(node)}
          >
            {/* Icon */}
            <div className="relative z-10 bg-background rounded-full">
              {getStatusIcon(node.status)}
            </div>

            {/* Card */}
            <Card
              className={`flex-1 p-4 transition-all ${getStatusColor(node.status)}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{node.name}</h4>
                  {node.description && (
                    <p className="text-sm text-muted-foreground mt-1">{node.description}</p>
                  )}
                </div>
                <Badge
                  variant={
                    node.status === "completed" || node.status === "in-progress"
                      ? "default"
                      : "secondary"
                  }
                  className={
                    node.status === "completed"
                      ? "bg-green-500"
                      : node.status === "in-progress"
                      ? "bg-primary"
                      : ""
                  }
                >
                  {node.status === "completed"
                    ? "Completed"
                    : node.status === "in-progress"
                    ? "In Progress"
                    : node.status === "available"
                    ? "Available"
                    : "Locked"}
                </Badge>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
