namespace GolfApi.Dtos
{
    public class HoleDto
    {
        public int HoleId { get; set; }         // 0 or omitted for new holes
        public int HoleNumber { get; set; }
        public int Par { get; set; }
        public int Handicap { get; set; }
        public int Yardage { get; set; }
    }
}
